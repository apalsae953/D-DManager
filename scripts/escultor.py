# Herramientas para esculpir figuras en Blender sin abrir su ventana: barro (volúmenes que se
# funden), telas simuladas con física, mechones, y un GLB compacto como los de `modelos.mjs`.
# Lo usa `heroes.py`. En metros, z hacia arriba y la espalda en -y.
import hashlib
import json
import math
import os
import struct
import tempfile

import bpy
import numpy as np
import openvdb
from mathutils import Vector
from mathutils.bvhtree import BVHTree

V3 = lambda *p: np.array(p, dtype=np.float64)


def uni(v):
    v = np.asarray(v, float)
    return v / (np.linalg.norm(v) or 1)


def giro(rx=0, ry=0, rz=0):
    """Matriz de giro, en grados, primero x, luego y, luego z."""
    x, y, z = (math.radians(a) for a in (rx, ry, rz))
    mx = np.array([[1, 0, 0], [0, math.cos(x), -math.sin(x)], [0, math.sin(x), math.cos(x)]])
    my = np.array([[math.cos(y), 0, math.sin(y)], [0, 1, 0], [-math.sin(y), 0, math.cos(y)]])
    mz = np.array([[math.cos(z), -math.sin(z), 0], [math.sin(z), math.cos(z), 0], [0, 0, 1]])
    return mz @ my @ mx


def marco(eje, hacia=(0, 1, 0)):
    """Base ortonormal con `eje` de tercera columna y `hacia` lo más cerca posible de la segunda."""
    w = uni(eje)
    u = uni(np.cross(np.asarray(hacia, float), w))
    return np.stack([u, np.cross(w, u), w], axis=1)


# --- Formas: cada una es (distancia(X, Y, Z), esquina mínima, esquina máxima) -----------------
def _local(c, m):
    c = np.asarray(c, float)
    if m is None:
        return lambda X, Y, Z: (X - c[0], Y - c[1], Z - c[2])
    def f(X, Y, Z):
        x, y, z = X - c[0], Y - c[1], Z - c[2]
        return tuple(m[0, k] * x + m[1, k] * y + m[2, k] * z for k in range(3))
    return f


def elip(c, r, rot=None):
    a = _local(c, rot)
    r = np.asarray(r, float)
    def f(X, Y, Z):
        x, y, z = a(X, Y, Z)
        k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2)
        k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2)
        return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
    m = r.max() if rot is not None else r
    return f, np.asarray(c) - m, np.asarray(c) + m


def cono(a, b, ra, rb, chato=1.0):
    """Miembro redondeado de a hasta b. `chato` lo aplasta en y."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    ba = b - a
    l2 = ba @ ba
    def f(X, Y, Z):
        x, y, z = X - a[0], (Y - a[1]), Z - a[2]
        t = np.clip((x * ba[0] + y * ba[1] + z * ba[2]) / l2, 0, 1)
        return np.sqrt((x - t * ba[0]) ** 2 + ((y - t * ba[1]) / chato) ** 2 + (z - t * ba[2]) ** 2) - (ra + (rb - ra) * t)
    m = max(ra, rb)
    return f, np.minimum(a, b) - m, np.maximum(a, b) + m


def tubo(puntos, radios):
    partes = [cono(puntos[i], puntos[i + 1], radios[i], radios[i + 1]) for i in range(len(puntos) - 1)]
    return junta(*partes)


def junta(*formas):
    def f(X, Y, Z):
        d = formas[0][0](X, Y, Z)
        for g in formas[1:]:
            d = np.minimum(d, g[0](X, Y, Z))
        return d
    return f, np.min([g[1] for g in formas], axis=0), np.max([g[2] for g in formas], axis=0)


def caja(c, m, red=0.01, rot=None):
    a = _local(c, rot)
    m = np.asarray(m, float)
    def f(X, Y, Z):
        q = [np.abs(v) - (m[k] - red) for k, v in enumerate(a(X, Y, Z))]
        fuera = np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q))
        return fuera + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - red
    r = np.linalg.norm(m) if rot is not None else m
    return f, np.asarray(c) - r, np.asarray(c) + r


def aro(c, R, r, rot=None, oval=1.0):
    """Anillo tumbado (eje z). `oval` lo estrecha en y."""
    a = _local(c, rot)
    def f(X, Y, Z):
        x, y, z = a(X, Y, Z)
        return np.sqrt((np.sqrt(x ** 2 + (y / oval) ** 2) - R) ** 2 + z ** 2) - r
    m = R + r
    return f, np.asarray(c) - m, np.asarray(c) + m


def corta(forma, punto, normal):
    """Quita lo que queda por delante del plano."""
    n = uni(normal)
    c = n @ np.asarray(punto, float)
    return (lambda X, Y, Z: np.maximum(forma[0](X, Y, Z), n[0] * X + n[1] * Y + n[2] * Z - c)), forma[1], forma[2]


def cascara(forma, grueso):
    return (lambda X, Y, Z: np.abs(forma[0](X, Y, Z)) - grueso / 2), forma[1] - grueso, forma[2] + grueso


def ondula(forma, cuanto, margen=0.02):
    """Suma `cuanto(x, y, z)` a la superficie: arrugas, anillas, vetas."""
    return (lambda X, Y, Z: forma[0](X, Y, Z) - cuanto(X, Y, Z)), forma[1] - margen, forma[2] + margen


def poligono(puntos, c, m, curva, grueso, borde=0.0):
    """Plancha con el contorno dado, combada. Con `borde`, solo su canto."""
    a = _local(c, m)
    P = np.asarray(puntos, float)
    def f(X, Y, Z):
        u, v, w = np.broadcast_arrays(*a(X, Y, Z))
        d2 = np.full(u.shape, 9.0)
        signo = np.ones(u.shape)
        for i in range(len(P)):
            p, q = P[i], P[i - 1]
            ex, ey = q - p
            wx, wy = u - p[0], v - p[1]
            t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
            d2 = np.minimum(d2, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
            c1, c2, c3 = v >= p[1], v < q[1], ex * wy > ey * wx
            signo = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -signo, signo)
        d = signo * np.sqrt(d2)
        if borde:
            d = np.abs(d) - borde
        return np.maximum(d, np.abs(w + curva * u ** 2) - grueso)
    r = np.abs(P).max() * 1.2 + 0.05
    return f, np.asarray(c) - r, np.asarray(c) + r


class Barro:
    """Rejilla de distancias donde se van fundiendo formas."""

    def __init__(self, h=0.006):
        self.h, self.cosas = h, []

    def pon(self, forma, k=0.0):
        self.cosas.append((forma, k, 1))
        return self

    def quita(self, forma, k=0.0):
        self.cosas.append((forma, k, -1))
        return self

    def saca(self):
        h = self.h
        lo = np.min([f[1] for f, _, s in self.cosas if s > 0], axis=0) - 0.03
        hi = np.max([f[2] for f, _, s in self.cosas if s > 0], axis=0) + 0.03
        n = np.ceil((hi - lo) / h).astype(int) + 1
        d = np.full(n, 0.5, np.float32)
        ejes = [(lo[k] + h * np.arange(n[k])).astype(np.float32) for k in range(3)]
        for (f, a, b), k, s in self.cosas:
            i0 = np.clip(np.floor((a - k - 3 * h - lo) / h).astype(int), 0, n)
            i1 = np.clip(np.ceil((b + k + 3 * h - lo) / h).astype(int) + 1, 0, n)
            if (i1 <= i0).any():
                continue
            z = tuple(slice(p, q) for p, q in zip(i0, i1))
            D = f(ejes[0][z[0]][:, None, None], ejes[1][z[1]][None, :, None], ejes[2][z[2]][None, None, :])
            A = d[z]
            if s < 0:
                A, D = -A, D
            if k > 0:
                m = np.clip(0.5 + 0.5 * (A - D) / k, 0, 1)
                R = A * (1 - m) + D * m - k * m * (1 - m)
            else:
                R = np.minimum(A, D)
            d[z] = R if s > 0 else -R
        g = openvdb.FloatGrid(0.5)
        g.copyFromArray(np.clip(d, -4 * h, 4 * h))
        v, q = g.convertToQuads(0.0)
        v = lo + v * h
        q = q.astype(int)
        p = v[q]
        if np.einsum('ij,ij->', np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]), p[:, 0] - v.mean(0)) < 0:
            q = q[:, ::-1]
        return v, q


# --- De Blender a números y vuelta ----------------------------------------------------------
def objeto(v, caras, nombre='pieza'):
    m = bpy.data.meshes.new(nombre)
    m.from_pydata([tuple(p) for p in np.asarray(v, float).tolist()], [], [tuple(int(i) for i in c) for c in caras])
    m.update()
    o = bpy.data.objects.new(nombre, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def leer(o):
    """Vértices y triángulos de un objeto con sus modificadores aplicados."""
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    m = e.to_mesh()
    m.calc_loop_triangles()
    v = np.empty(len(m.vertices) * 3)
    m.vertices.foreach_get('co', v)
    t = np.empty(len(m.loop_triangles) * 3, int)
    m.loop_triangles.foreach_get('vertices', t)
    e.to_mesh_clear()
    return v.reshape(-1, 3), t.reshape(-1, 3)


def afina(v, caras, tope, suaviza=0, fuerza=0.5, subdivide=0):
    """Alisa y deja la malla en `tope` triángulos, quitando de donde menos se nota."""
    o = objeto(v, caras)
    if suaviza:
        s = o.modifiers.new('s', 'SMOOTH')
        s.iterations, s.factor = suaviza, fuerza
    if subdivide:
        s = o.modifiers.new('d', 'SUBSURF')
        s.levels = subdivide
    _, t = leer(o)
    if tope and len(t) > tope:
        d = o.modifiers.new('r', 'DECIMATE')
        d.ratio = tope / len(t)
    v, t = leer(o)
    bpy.data.objects.remove(o)
    return v, t


def choque(v, caras, holgura=0.008):
    o = objeto(v, caras, 'choque')
    c = o.modifiers.new('c', 'COLLISION')
    o.collision.thickness_outer = holgura
    o.collision.thickness_inner = 0.05
    o.collision.cloth_friction = 12
    return o


def simula(v, caras, fijos, choques, cuadros=60, viento=0.0, lado=0.0, rigida=0.4, masa=0.3, propia=True, semilla=1, calidad=7):
    """Deja caer una tela sujeta por `fijos` (índice -> peso) y devuelve cómo queda.

    Es lo que más tarda: si nada ha cambiado se aprovecha la última vez."""
    huella = hashlib.sha1(repr([cuadros, viento, lado, rigida, masa, propia, semilla, calidad, sorted(fijos.items())]).encode())
    for m in [(v, caras), *[c[:2] for c in choques]]:
        for a in m:
            huella.update(np.round(np.asarray(a, float), 5).tobytes())
    guardada = os.path.join(tempfile.gettempdir(), f'heroes-tela-{huella.hexdigest()[:16]}.npy')
    if os.path.exists(guardada):
        return np.load(guardada)
    esc = bpy.context.scene
    objs = [choque(*c) for c in choques]
    o = objeto(v, caras, 'tela')
    g = o.vertex_groups.new(name='fijo')
    for i, p in fijos.items():
        g.add([int(i)], p, 'REPLACE')
    m = o.modifiers.new('tela', 'CLOTH')
    s = m.settings
    s.quality, s.mass, s.air_damping = calidad, masa, 1.2
    s.tension_stiffness = s.compression_stiffness = 22
    s.shear_stiffness, s.bending_stiffness = 6, rigida
    s.tension_damping = s.compression_damping = 8
    s.vertex_group_mass = 'fijo'
    c = m.collision_settings
    c.collision_quality, c.distance_min = 3, 0.006
    c.use_self_collision, c.self_distance_min = propia, 0.005
    m.point_cache.frame_start, m.point_cache.frame_end = 1, cuadros
    esc.frame_start, esc.frame_end = 1, cuadros
    if viento:
        w = bpy.data.objects.new('viento', None)
        esc.collection.objects.link(w)
        w.rotation_euler = (math.radians(90), 0, math.radians(lado))  # sopla hacia -y
        bpy.context.view_layer.objects.active = w
        with bpy.context.temp_override(object=w, active_object=w):
            bpy.ops.object.forcefield_toggle()
        w.field.type = 'WIND'
        w.field.strength, w.field.noise, w.field.seed, w.field.flow = viento, viento * 0.6, semilla, 0.6
        objs.append(w)
    for f in range(1, cuadros + 1):
        esc.frame_set(f)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    sale = np.empty(len(o.data.vertices) * 3)
    e.data.vertices.foreach_get('co', sale)
    for x in [o, *objs]:
        bpy.data.objects.remove(x)
    esc.frame_set(1)
    np.save(guardada, sale.reshape(-1, 3))
    return sale.reshape(-1, 3)


def rejilla(nu, nv, punto, cerrada=False):
    """Malla de nu por nv puntos; `punto(u, v)` con u y v de 0 a 1. Fila 0, la de arriba."""
    V = [punto(i / (nu if cerrada else nu - 1), j / (nv - 1)) for j in range(nv) for i in range(nu)]
    F = []
    for j in range(nv - 1):
        for i in range(nu if cerrada else nu - 1):
            a, b = j * nu + i, j * nu + (i + 1) % nu
            F.append((a, a + nu, b + nu, b))
    return np.array(V, float), F


def curva(puntos, n):
    """Curva suave que pasa por los puntos (Catmull-Rom)."""
    P = np.asarray(puntos, float)
    P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    sale = []
    for s in np.linspace(0, len(P) - 3 - 1e-6, n):
        i = int(s)
        t = s - i
        a, b, c, d = P[i:i + 4]
        sale.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(sale)


def barrido(puntos, radio, lados=6, n=10, chato=1.0, hacia=(0, 1, 0)):
    """Mechón, cuerda o rama a lo largo de una curva. `radio(t)` da el grosor."""
    C = curva(puntos, n)
    V, F = [], []
    for i, p in enumerate(C):
        m = marco(C[min(i + 1, n - 1)] - C[max(i - 1, 0)], hacia)
        r = radio(i / (n - 1))
        for k in range(lados):
            a = 2 * math.pi * k / lados
            V.append(p + m[:, 0] * math.cos(a) * r + m[:, 1] * math.sin(a) * r * chato)
    for i in range(n - 1):
        for k in range(lados):
            a, b = i * lados + k, i * lados + (k + 1) % lados
            F.append((a, b, b + lados, a + lados))
    F += [tuple(range(lados))[::-1], tuple((n - 1) * lados + k for k in range(lados))]
    return np.array(V), F


def suma(mallas):
    V, F, base = [], [], 0
    for v, f in mallas:
        V.append(np.asarray(v, float))
        F += [tuple(int(i) + base for i in c) for c in f]
        base += len(v)
    return np.vstack(V), F


def sueltas(v, caras):
    """Triángulos sin compartir vértices: aristas vivas."""
    t = np.array([(c[0], c[i], c[i + 1]) for c in caras for i in range(1, len(c) - 1)])
    return np.asarray(v, float)[t].reshape(-1, 3), np.arange(len(t) * 3).reshape(-1, 3)


class Figura:
    def __init__(self, nombre):
        self.nombre, self.piezas = nombre, []

    def pon(self, nombre, material, v, t):
        t = np.asarray([(c[0], c[i], c[i + 1]) for c in t for i in range(1, len(c) - 1)], int)
        self.piezas.append((nombre, material, np.asarray(v, float), t))

    def barro(self, nombre, material, b, tope, suaviza=2):
        self.pon(nombre, material, *afina(*b.saca(), tope, suaviza))

    def sombras(self, rayos=44, lejos=0.45):
        """Cuánto cielo ve cada vértice: oscurece los pliegues y lo que queda debajo de algo."""
        V, T = suma([(v, t) for _, _, v, t in self.piezas])
        arbol = BVHTree.FromPolygons([tuple(p) for p in V.tolist()], [tuple(int(i) for i in c) for c in T])
        i = np.arange(rayos) + 0.5
        fi, z = math.pi * (1 + 5 ** 0.5) * i, 1 - i / rayos
        base = np.stack([np.cos(fi) * np.sqrt(1 - z * z), np.sin(fi) * np.sqrt(1 - z * z), z], axis=1)
        sale = []
        for _, _, v, t in self.piezas:
            n = np.zeros_like(v)
            c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
            for k in range(3):
                np.add.at(n, t[:, k], c)
            n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
            luz = np.empty(len(v))
            for j, (p, m) in enumerate(zip(v, n)):
                M = marco(m, (0.31, 0.9, 0.2))
                o = Vector(p + m * 0.004)
                da = 0.0
                for r in (base @ M.T).tolist():
                    toca = arbol.ray_cast(o, Vector(r), lejos)[3]
                    if toca is None and r[2] < 0 and -o.z / r[2] < lejos:
                        toca = -o.z / r[2]
                    da += 1 if toca is None else min(1, max(0, toca) / lejos) ** 0.7
                luz[j] = da / rayos
            sale.append(luz)
        return sale

    def guarda(self, ruta):
        luces = self.sombras()
        trozos, largo = [], 0
        js = {'asset': {'version': '2.0', 'generator': 'scripts/heroes.py'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'scene': 0,
              'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'materials': [], 'accessors': [], 'bufferViews': [], 'buffers': []}
        def mete(b, **extra):
            nonlocal largo
            js['bufferViews'].append({'buffer': 0, 'byteOffset': largo, 'byteLength': len(b), **extra})
            b += bytes(-len(b) % 4)
            trozos.append(b)
            largo += len(b)
            return len(js['bufferViews']) - 1
        mats = {}
        for (nombre, material, v, t), luz in zip(self.piezas, luces):
            v = np.stack([v[:, 0], v[:, 2], -v[:, 1]], axis=1)  # en la web, y hacia arriba
            tope = np.abs(v).max()
            q = np.empty((len(v), 4), np.int16)
            q[:, :3] = np.round(v / tope * 32767)
            q[:, 3] = np.round(np.clip(luz, 0, 1) * 32767)
            ancho = len(v) > 65535
            a = mete(q.tobytes(), byteStride=8, target=34962)
            b = mete(t.astype(np.uint32 if ancho else np.uint16).tobytes(), target=34963)
            js['accessors'] += [{'bufferView': a, 'componentType': 5122, 'normalized': True, 'count': len(v), 'type': 'VEC3', 'min': q[:, :3].min(0).tolist(), 'max': q[:, :3].max(0).tolist()},
                                {'bufferView': b, 'componentType': 5125 if ancho else 5123, 'count': int(t.size), 'type': 'SCALAR'}]
            if material not in mats:
                mats[material] = len(mats)
                js['materials'].append({'name': material})
            js['scenes'][0]['nodes'].append(len(js['nodes']))
            js['nodes'].append({'name': nombre, 'mesh': len(js['meshes']), 'scale': [float(tope)] * 3, 'extras': {'sombra': True}})
            js['meshes'].append({'name': nombre, 'primitives': [{'attributes': {'POSITION': len(js['accessors']) - 2}, 'indices': len(js['accessors']) - 1, 'material': mats[material]}]})
        js['buffers'].append({'byteLength': largo})
        texto = json.dumps(js, separators=(',', ':')).encode()
        texto += b' ' * (-len(texto) % 4)
        cuerpo = b''.join(trozos)
        with open(ruta, 'wb') as f:
            f.write(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(texto) + largo, len(texto), b'JSON') + texto + struct.pack('<I4s', largo, b'BIN\0') + cuerpo)
        print('HECHO', self.nombre, f'{(28 + len(texto) + largo) / 1024:.0f} KB', sum(len(t) for *_, t in self.piezas), 'caras |', ', '.join(f'{n} {len(t)}' for n, _, _, t in self.piezas))
