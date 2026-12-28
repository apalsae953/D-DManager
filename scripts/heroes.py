# Los cuatro héroes de «El umbral», esculpidos y vestidos con telas simuladas. Hace falta Blender:
#   blender -b --factory-startup -P scripts/heroes.py -- maga paladin enano exploradora
# Deja un GLB por figura en `src/piezas3d/modelos/`. Se ven de espaldas: ahí está el detalle.
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from escultor import (V3, Barro, Figura, afina, aro, barrido, caja, cascara, cono, corta, curva, elip, giro, junta, marco, ondula, poligono, rejilla, simula, sueltas, suma, tubo, uni)  # noqa: E402

DESTINO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'piezas3d', 'modelos')
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)


def mano(b, c, eje, dorso, e=1.0, rg=0.022, k=0.006):
    """Un puño cerrado sobre un mango: `eje` hacia el pulgar, `dorso` hacia el dorso."""
    c, w = np.asarray(c, float), uni(eje)
    u = uni(np.asarray(dorso, float) - (np.asarray(dorso, float) @ w) * w)
    v = np.cross(w, u)
    b.pon(elip(c + u * (rg + 0.012) * e - v * 0.012 * e, V3(0.017, 0.040, 0.043) * e, np.stack([u, v, w], 1)), k)
    for i in range(4):
        o = c + w * (i - 1.5) * 0.0215 * e
        r = (rg + 0.009) * e * (1 - 0.04 * abs(i - 2))
        pts = [o + (u * math.cos(a) + v * math.sin(a)) * r for a in np.radians([20, 75, 130, 190, 245])]
        b.pon(tubo(pts, [0.0115 * e, 0.0112 * e, 0.0105 * e, 0.0098 * e, 0.0085 * e]), 0.003)
    pts = [c + w * 0.040 * e + (u * math.cos(a) + v * math.sin(a)) * (rg + 0.010) * e for a in np.radians([-25, -80, -140])]
    b.pon(tubo(pts, [0.0145 * e, 0.0125 * e, 0.0105 * e]), 0.006)
    return c + u * (rg + 0.012) * e - v * 0.045 * e  # donde llega la muñeca


def bota(b, tobillo, punta, e=1.0, k=0.012, tacon=True):
    """Pie calzado: `punta` es hacia dónde mira."""
    a, f = np.asarray(tobillo, float), uni([punta[0], punta[1], 0])
    s = V3(a[0], a[1], 0)
    m = marco((0, 0, 1), f)
    b.pon(elip(s + f * 0.045 * e + V3(0, 0, 0.040 * e), V3(0.046, 0.115, 0.044) * e, m), k)
    b.pon(elip(s + f * 0.125 * e + V3(0, 0, 0.030 * e), V3(0.050, 0.075, 0.034) * e, m), k)
    b.pon(elip(s - f * 0.045 * e + V3(0, 0, 0.045 * e), V3(0.038, 0.045, 0.050) * e, m), k)
    b.pon(cono(s + V3(0, 0, 0.05 * e), a + V3(0, 0, 0.03), 0.044 * e, 0.042 * e), k)
    b.pon(caja(s + f * 0.058 * e + V3(0, 0, 0.009), V3(0.040, 0.116, 0.010) * e, 0.008, m), 0.010)
    if tacon:
        b.pon(caja(s - f * 0.048 * e + V3(0, 0, 0.014 * e), V3(0.036, 0.036, 0.015) * e, 0.006, m), 0.003)


def torso(b, z, ancho=1.0, fondo=1.0, k=0.05):
    """Tronco: `z` da la altura de cadera, cintura, pecho y hombros."""
    b.pon(elip((0, 0.0, z[0]), V3(0.165 * ancho, 0.125 * fondo, 0.115)))
    b.pon(elip((0, 0.005, z[1]), V3(0.135 * ancho, 0.100 * fondo, 0.130)), k)
    b.pon(elip((0, 0.0, z[2]), V3(0.168 * ancho, 0.122 * fondo, 0.175)), k)
    b.pon(cono((-0.15 * ancho, -0.012, z[3]), (0.15 * ancho, -0.012, z[3]), 0.062, 0.062), k)
    b.pon(cono((0, -0.03, z[3] - 0.06), (0, 0.0, z[3] + 0.09), 0.095 * ancho, 0.056), k)


def campanea(v, alto, largo, ancho, atras=0.0, lado=0.0):
    """Da vuelo a una tela ya caída sin perder sus pliegues."""
    t = np.clip((alto - v[:, 2]) / largo, 0, 1)
    v = v.copy()
    v[:, 0] = v[:, 0] * (1 + ancho * t ** 1.3) + lado * t ** 2
    v[:, 1] -= atras * t ** 2
    return v


def mechones(guias, radio, lados=5, n=9, chato=0.55):
    return suma([barrido(g, radio, lados, n, chato, hacia=(0, -1, 0.2)) for g in guias])


# ------------------------------------------------------------------------------------ PALADÍN
def paladin():
    F = Figura('paladin')
    HD, HI = V3(0.222, -0.015, 1.485), V3(-0.222, -0.015, 1.485)
    CD, MD = V3(0.335, -0.075, 1.235), V3(0.405, 0.035, 1.020)
    CI, MI = V3(-0.325, -0.050, 1.225), V3(-0.330, 0.165, 1.140)
    acero = Barro(0.0055)
    # Espaldar y faldones de láminas.
    peto = Barro(0.008)
    torso(peto, (0.98, 1.12, 1.33, 1.47), 1.06, 1.12)
    espalda = junta(elip((0, -0.005, 1.33), (0.190, 0.145, 0.190)), elip((0, 0, 1.14), (0.155, 0.122, 0.12)))
    acero.pon(espalda, 0.03)
    for i in range(4):
        z = 1.075 - i * 0.042
        r = 0.158 + i * 0.013
        acero.pon(corta(corta(elip((0, 0, z), (r, r * 0.80, 0.075)), (0, 0, z - 0.034), (0, 0, -1)), (0, 0, z + 0.03), (0, 0, 1)))
    # Gola con reborde.
    acero.pon(cono((0, -0.005, 1.50), (0, 0.0, 1.60), 0.098, 0.072), 0.02)
    acero.pon(aro((0, -0.004, 1.535), 0.092, 0.009, giro(-8)), 0.004)
    # Hombreras: tres láminas que montan unas sobre otras, cada una con su cordón.
    for s, H, C in ((1, HD, CD), (-1, HI, CI)):
        baja = uni(C - H)
        for i in range(4):
            c = H + V3(s * 0.012, 0, 0.022) + baja * 0.040 * i
            r = V3(0.098, 0.118, 0.092) - 0.007 * i
            fin = c + baja * (0.040 if i < 3 else 0.055)
            m = marco(baja, (0, 1, 0))
            cup = elip(c, r, np.stack([m[:, 0], m[:, 1], m[:, 2]], 1))
            acero.pon(corta(cup, fin, baja))
            acero.pon(corta(corta(elip(c, r + 0.0055, m), fin, baja), fin - baja * 0.011, -baja), 0.002)
        # Reborde alto que protege el cuello.
        acero.pon(cono(H + V3(-s * 0.055, -0.055, 0.105), H + V3(-s * 0.055, 0.055, 0.105), 0.011, 0.011), 0.025)
    for H, C, M, s in ((HD, CD, MD, 1), (HI, CI, MI, -1)):
        acero.pon(cono(H + (C - H) * 0.35, C, 0.056, 0.047), 0.006)
        codo = uni(C - (H + M) / 2)
        acero.pon(elip(C + codo * 0.008, (0.058, 0.058, 0.056)), 0.004)
        acero.pon(elip(C + V3(s * 0.034, 0, 0), (0.012, 0.062, 0.052), giro(0, s * 12)), 0.006)
        acero.pon(cono(C + codo * 0.03, C + codo * 0.068, 0.020, 0.007), 0.012)
        ante = uni(M - C)
        acero.pon(cono(C + ante * 0.045, M - ante * 0.02, 0.050, 0.037), 0.004)
        # Guantelete acampanado.
        acero.pon(cono(M - ante * 0.075, M - ante * 0.01, 0.055, 0.036), 0.003)
        for j in range(3):
            acero.pon(aro(M - ante * (0.072 - j * 0.024), 0.0525 - j * 0.0065, 0.0042, marco(ante)), 0.002)
    # Piernas: quijote, rodillera, greba con gemelo y escarpe de láminas.
    RD, RI, TD, TI = V3(0.150, 0.000, 0.525), V3(-0.125, 0.035, 0.530), V3(0.172, -0.055, 0.105), V3(-0.140, 0.030, 0.105)
    for K, T, x, f in ((RD, TD, 0.100, (0.20, 1)), (RI, TI, -0.098, (-0.14, 1))):
        acero.pon(cono((x, 0, 0.93), K, 0.094, 0.066), 0.01)
        acero.pon(elip(K + V3(0, 0.012, 0), (0.066, 0.072, 0.066)), 0.004)
        acero.pon(elip(K + V3(math.copysign(0.052, x), -0.005, 0), (0.012, 0.050, 0.046)), 0.006)
        acero.pon(cono(K - V3(0, 0, 0.05), T, 0.060, 0.043), 0.006)
        acero.pon(elip(K * 0.68 + T * 0.32 + V3(0, -0.024, 0), (0.054, 0.052, 0.115)), 0.02)
        acero.pon(aro(T + V3(0, 0, 0.022), 0.046, 0.006), 0.003)
        pie = Barro()
        bota(pie, T, f, 1.03)
        for forma, k, _ in pie.cosas:
            d = uni([f[0], f[1], 0])
            acero.pon(ondula(forma, lambda X, Y, Z, d=d: 0.0016 * np.sin((d[0] * X + d[1] * Y) * 170), 0.004), k)
    n = uni([0.30, 0.16, -0.94])  # hacia dónde apunta la espada
    puno = MD + V3(0.018, 0.055, -0.060)
    mu = mano(acero, puno, -n, (0.9, -0.5, 0.1), 1.12, 0.018)
    acero.pon(cono(MD, mu, 0.034, 0.030), 0.01)
    asa = MI + V3(-0.035, 0.075, 0.0)
    mu = mano(acero, asa, (0.1, 0.1, 1), (0.8, -0.5, 0), 1.1, 0.018)
    acero.pon(cono(MI, mu, 0.034, 0.030), 0.01)

    casco = Barro(0.005)
    cabeza = elip((0, 0.012, 1.735), (0.095, 0.124, 0.136))
    casco.pon(cabeza)
    for i in range(3):  # cubrenuca de láminas
        a, b_ = V3(0, 0.004 - 0.010 * i, 1.690 - 0.026 * i), V3(0, -0.006 - 0.013 * i, 1.655 - 0.026 * i)
        casco.pon(corta(cono(a, b_, 0.093 + 0.006 * i, 0.106 + 0.009 * i, 1.16), b_, (0, 0.25, -1)), 0.001)
    casco.pon(elip((0, -0.010, 1.782), (0.0075, 0.124, 0.096)), 0.016)  # cresta
    casco.pon(corta(corta(elip((0, 0.012, 1.735), (0.103, 0.128, 0.136)), (0, 0, 1.728), (0, 0, 1)), (0, 0, 1.706), (0, 0, -1)), 0.002)
    casco.pon(corta(elip((0, 0.060, 1.690), (0.086, 0.110, 0.105)), (0, 0, 1.60), (0, 0, -1)), 0.012)  # visera
    for s in (-1, 1):
        casco.pon(elip((s * 0.101, 0.030, 1.735), (0.009, 0.020, 0.020)), 0.002)
        casco.quita(caja((s * 0.045, 0.150, 1.748), (0.030, 0.05, 0.006), 0.003))

    # Penacho de crin: una cola con estrías y unas hebras sueltas.
    hebra = lambda X, Y, Z: 0.0034 * np.sin(X * 520 + 2.5 * np.sin(Z * 16) + 40 * Y) + 0.0022 * np.sin(X * 900 - Y * 130 + 3 * np.sin(Z * 21))
    crin = Barro(0.0045)
    cola = curva([(0, 0.075, 1.872), (0, 0.010, 1.925), (0.002, -0.075, 1.915), (0.010, -0.140, 1.840), (0.022, -0.168, 1.735), (0.040, -0.176, 1.620), (0.060, -0.190, 1.520)], 13)
    grueso = [0.016, 0.024, 0.030, 0.034, 0.037, 0.039, 0.040, 0.040, 0.038, 0.034, 0.028, 0.018, 0.005]
    crin.pon(ondula(tubo(cola, grueso), hebra), 0.01)
    crin.pon(ondula(tubo([p + V3(0.022, 0.012, 0) * (i / 12) for i, p in enumerate(cola[:11])], [g * 0.62 for g in grueso[:10]] + [0.004]), hebra), 0.012)
    F.barro('penacho', 'plumas', crin, 1500, 0)
    azar = random.Random(5)
    sueltos = []
    for i in range(22):
        a, l = azar.uniform(-1, 1), azar.uniform(0.0, 0.11)
        sueltos.append([(a * 0.012, -0.06, 1.925), (a * 0.034 + 0.006, -0.155, 1.835), (a * 0.044 + 0.022, -0.200, 1.700), (a * 0.052 + 0.045, -0.212 - 0.02 * azar.random(), 1.56 - 0.04 + l)])
    F.pon('hebras', 'plumas', *mechones(sueltos, lambda t: 0.0036 * (1 - t) ** 0.5 + 0.0005, 3, 7, 0.7))

    malla_ = Barro(0.007)  # cota de malla que asoma
    malla_.pon(cono((0, 0.02, 0.98), (0, 0.03, 0.80), 0.160, 0.185, 0.78))
    malla_.quita(caja((0, 0, 0.765), (0.4, 0.4, 0.04), 0.002))

    # Escudo: visto por dentro, embrazado y algo girado hacia fuera.
    cE, mE = V3(-0.445, 0.155, 1.075), marco((0.02, 0.05, 1), (-0.80, 0.62, 0))
    mE = np.stack([mE[:, 0], V3(0, 0, 1), np.cross(mE[:, 0], V3(0, 0, 1))], 1)
    perfil = [(-0.235, 0.300), (0.235, 0.300), (0.236, 0.060), (0.205, -0.120), (0.130, -0.290), (0.0, -0.430), (-0.130, -0.290), (-0.205, -0.120), (-0.236, 0.060)]
    comba = 0.85 if (mE[:, 2] @ V3(-0.8, 0.62, 0)) > 0 else -0.85
    esc = Barro(0.006)
    esc.pon(poligono(perfil, cE, mE, comba, 0.010))
    canto = Barro(0.0055)
    canto.pon(poligono(perfil, cE, mE, comba, 0.0145, 0.011))
    correas = Barro(0.005)
    for dz in (0.10, -0.06):
        p = [cE + mE @ V3(x, dz, 0) + V3(0.62, -0.5, 0) * h for x, h in ((-0.13, 0.05), (-0.05, 0.10), (0.05, 0.10), (0.13, 0.04))]
        correas.pon(tubo(p, [0.012] * 4))

    # Espada larga.
    m = marco(n, (0.5, 1, 0))
    en = lambda x, y, z: puno + m @ V3(x, y, z)
    B = 0.93
    filo = []
    for z, a, g in ((0.115, 0.024, 0.0048), (0.115 + B * 0.82, 0.0175, 0.0034), (0.115 + B * 0.95, 0.011, 0.0026)):
        filo += [en(-a, 0, z), en(0, -g, z), en(a, 0, z), en(0, g, z)]
    filo.append(en(0, 0, 0.115 + B))
    caras = [(i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k) for i in range(2) for k in range(4)] + [(8 + k, 8 + (k + 1) % 4, 12) for k in range(4)]
    F.pon('hoja', 'filo', *sueltas(filo, [c[::-1] for c in caras]))
    oro = Barro(0.0045)
    oro.pon(tubo([en(x, 0, 0.103 + 0.16 * x * x) for x in (-0.125, -0.06, 0, 0.06, 0.125)], [0.0105, 0.0085, 0.0125, 0.0085, 0.0105]))
    oro.pon(elip(en(0, 0, -0.112), (0.024, 0.024, 0.024)))
    cuero = Barro(0.0045)
    cuero.pon(ondula(cono(en(0, 0, -0.09), en(0, 0, 0.095), 0.0125, 0.0145), lambda X, Y, Z: 0.0012 * np.sin((X * n[0] + Y * n[1] + Z * n[2]) * 420), 0.003))
    # Broches de la capa.
    for s in (-1, 1):
        oro.pon(elip((s * 0.135, -0.118, 1.500), (0.026, 0.012, 0.026)))
        oro.pon(aro((s * 0.135, -0.124, 1.500), 0.022, 0.005, giro(90)), 0.002)

    va = acero.saca()
    ligero = afina(*va, 9000)
    # Capa, prendida entre las hombreras. La empuja el aire que sale de la puerta.
    def corte(u, v):
        a = u * 2 - 1
        ancho = 0.245 + 0.50 * v ** 0.8
        pl = (0.014 + 0.030 * v ** 0.7) * math.sin(a * math.pi * 5.5 + 0.6 + 0.5 * math.sin(a * 5))
        return (ancho * a, -0.172 + 0.055 * abs(a) ** 2.2 - 0.30 * v ** 0.75 + pl, 1.515 + 0.020 * abs(a) ** 3 - 1.30 * v)
    V, Q = rejilla(104, 80, corte)
    fijos = {i: 1.0 for i in range(104)}
    fijos.update({104 + i: 0.5 for i in range(104)})
    faldar = afina(*malla_.saca(), 800)
    V = simula(V, Q, fijos, [ligero, faldar], 46, viento=6.0, lado=-16, rigida=0.45, semilla=3, calidad=5)
    V = campanea(V, 1.50, 1.30, 0.42, 0.10, 0.05)
    F.pon('capa', 'capa', *afina(V, Q, 6600, 1, 0.4, 1))
    F.barro('armadura', 'acero', acero, 6900)
    F.barro('casco', 'acero', casco, 1700)
    F.barro('cota', 'cota', malla_, 420)
    F.barro('escudo', 'madera', esc, 420, 1)
    F.barro('canto', 'oro', canto, 700, 1)
    F.barro('dorado', 'oro', oro, 900, 1)
    c2, t2 = suma([afina(*correas.saca(), 260), afina(*cuero.saca(), 260)])
    F.pon('correas', 'cuero', c2, t2)
    return F


# --------------------------------------------------------------------------------------- MAGA
def maga():
    F = Figura('maga')
    HD, HI = V3(0.172, -0.010, 1.375), V3(-0.172, -0.010, 1.375)
    CD, MD = V3(0.255, -0.060, 1.110), V3(0.330, 0.085, 0.930)
    CI, MI = V3(-0.300, -0.030, 1.150), V3(-0.390, 0.170, 1.215)
    cuerpo = Barro(0.007)
    torso(cuerpo, (0.93, 1.05, 1.22, 1.36), 0.90, 0.92)
    arruga = lambda X, Y, Z: 0.0035 * np.sin(X * 60 + Z * 38 + 2.2 * np.sin(Z * 17)) + 0.003 * np.sin(Z * 95 - X * 30 + 1.7 * np.sin(X * 21 + Y * 9))
    manga = Barro(0.0055)
    for H, C, M, cae in ((HD, CD, MD, 0.10), (HI, CI, MI, 0.20)):
        d = uni(M - C)
        largo = np.linalg.norm(M - C)
        plie = lambda X, Y, Z, d=d, C=C: 0.0055 * np.sin(((X - C[0]) * d[0] + (Y - C[1]) * d[1] + (Z - C[2]) * d[2]) * 62 + 9 * (X - C[0]) + 1.5 * np.sin(Z * 26))
        manga.pon(ondula(cono(H, C, 0.062, 0.058), plie), 0.02)
        # Manga ancha que cuelga de la muñeca.
        fuera = junta(cono(C, M + d * 0.01, 0.060, 0.074), cono(C + d * largo * 0.45, M + V3(0, 0, -cae) - d * 0.03, 0.052, 0.046))
        manga.pon(ondula(fuera, plie), 0.035)
        manga.quita(junta(cono(M - d * 0.07, M + d * 0.10, 0.030, 0.072), cono(M - d * 0.01 + V3(0, 0, -cae * 0.35), M + d * 0.08 + V3(0, 0, -cae * 0.9), 0.030, 0.034)), 0.008)
        manga.quita((lambda X, Y, Z, d=d, M=M: -((X - M[0]) * d[0] + (Y - M[1]) * d[1] + (Z - M[2]) * d[2] - 0.022), M - 0.35, M + 0.35), 0.004)
    # Todo lo que toca la falda.
    pierna = Barro(0.012)
    torso(pierna, (0.93, 1.05, 1.22, 1.36), 0.90, 0.92)
    pierna.pon(cono((0.085, 0, 0.90), (0.120, 0.055, 0.48), 0.088, 0.060), 0.03).pon(cono((0.120, 0.055, 0.48), (0.130, -0.02, 0.06), 0.060, 0.045), 0.03)
    pierna.pon(cono((-0.085, 0, 0.90), (-0.095, 0.0, 0.48), 0.088, 0.060), 0.03).pon(cono((-0.095, 0.0, 0.48), (-0.105, -0.045, 0.06), 0.060, 0.045), 0.03)
    dentro = afina(*pierna.saca(), 3000)
    suelo = (np.array([(-2, -2, 0), (2, -2, 0), (2, 2, 0), (-2, 2, 0)], float), [(0, 1, 2, 3)])

    def falda(u, v):
        a = 2 * math.pi * u
        w = v ** 0.9
        pl = 1 + (0.055 + 0.05 * v) * math.sin(a * 15 + 0.8 * math.sin(a * 3))
        return ((0.128 + 0.300 * w) * pl * math.cos(a), (0.100 + 0.290 * w) * pl * math.sin(a) - 0.055 * v, 1.045 - 1.02 * v)
    V, Q = rejilla(150, 74, falda, True)
    fijos = {i: 1.0 for i in range(150)}
    V = simula(V, Q, fijos, [dentro, suelo], 52, viento=3.0, lado=12, rigida=0.5, propia=False, semilla=7)
    V = campanea(V, 1.045, 1.02, 0.24, 0.05)
    V[:, 1] *= 1 + 0.12 * np.clip((1.045 - V[:, 2]) / 1.02, 0, 1)
    F.pon('falda', 'tunica', *afina(V, Q, 6000, 1, 0.4, 1))
    b2 = Barro(0.007)
    for forma, k, s in cuerpo.cosas:
        b2.pon(ondula(forma, arruga), k)
    F.barro('cuerpo', 'tunica', b2, 900)
    F.barro('mangas', 'tunica', manga, 3000)

    # Esclavina corta sobre los hombros.
    hombros = Barro(0.012)
    torso(hombros, (0.93, 1.05, 1.22, 1.36), 0.92, 0.95)
    for H, C in ((HD, CD), (HI, CI)):
        hombros.pon(cono(H, C, 0.066, 0.064), 0.02)
    def esclavina(u, v):
        a = -math.pi / 2 + (u - 0.5) * 2 * math.pi * 0.86
        w = v ** 0.55
        pl = 1 + 0.05 * v * math.sin(a * 13)
        return ((0.082 + 0.235 * w) * pl * math.cos(a), (0.078 + 0.130 * w) * pl * math.sin(a) - 0.01, 1.450 - 0.045 * v ** 0.4 - 0.30 * v ** 1.5)
    V, Q = rejilla(120, 34, esclavina)
    V = simula(V, Q, {i: 1.0 for i in range(240)}, [afina(*hombros.saca(), 3000)], 40, viento=2.0, rigida=0.6, propia=False, semilla=2)
    F.pon('esclavina', 'esclavina', *afina(V, Q, 2600, 1, 0.4, 1))
    borde = [V[33 * 120 + i] for i in range(0, 120, 3)]
    F.pon('ribete', 'oro', *barrido(borde, lambda t: 0.0042, 4, 90))

    piel = Barro(0.0045)
    baston = V3(-0.425, 0.235, 1.215)
    mu = mano(piel, baston, (0, 0, 1), (0.5, -0.9, 0), 0.92, 0.017)
    piel.pon(cono(MI - uni(MI - CI) * 0.05, mu, 0.024, 0.022), 0.01)
    # La derecha, abierta, con los dedos relajados.
    d = uni(MD - CD)
    p = MD + d * 0.045
    piel.pon(cono(MD - d * 0.05, p, 0.023, 0.024), 0.0)
    piel.pon(elip(p + d * 0.035, (0.036, 0.016, 0.045), marco(d, (0.9, -0.3, 0.3))), 0.012)
    for i in range(4):
        o = p + d * 0.070 + V3(0.10, 0.55, 0.35) * (i - 1.5) * 0.019
        piel.pon(tubo([o, o + d * 0.034 + V3(0.004, 0, 0), o + d * 0.058 + V3(-0.004, 0.004, -0.010), o + d * 0.072 + V3(-0.014, 0.004, -0.020)], [0.0088, 0.008, 0.0072, 0.006]), 0.006)
    piel.pon(tubo([p + V3(0, 0.025, 0.02), p + d * 0.03 + V3(0.0, 0.05, 0.028), p + d * 0.058 + V3(-0.005, 0.058, 0.022)], [0.012, 0.0095, 0.007]), 0.008)
    piel.pon(elip((0, 0.018, 1.545), (0.074, 0.092, 0.110)), 0.0).pon(cono((0, -0.005, 1.40), (0, 0.005, 1.50), 0.050, 0.046), 0.02)
    F.barro('piel', 'piel', piel, 1500)

    # Sombrero: ala ondulada y copa vencida hacia atrás, con sus arrugas.
    def sombrero(u, v):
        a = 2 * math.pi * u
        if v < 0.36:  # ala, de fuera adentro
            t = v / 0.36
            r = 0.285 - 0.180 * t
            z = 1.612 + 0.016 * math.sin(2 * a + 0.7) * (1 - t) ** 1.2 + 0.010 * math.sin(5 * a + 2) * (1 - t) ** 2 - 0.030 * (1 - t) ** 1.6
            return (r * math.cos(a), r * math.sin(a) * 1.04 + 0.012, z)
        t = (v - 0.36) / 0.64
        r = 0.106 * (1 - t) ** 0.95 + 0.004
        r *= 1 + 0.10 * math.sin(t * 21 + 1.1 * math.sin(a + 1)) * math.sin(math.pi * min(1, t * 1.3)) ** 0.7 + 0.035 * math.sin(3 * a + t * 9)
        s = max(0, t - 0.22) / 0.78
        return (r * math.cos(a) * (1 - 0.2 * s) + 0.030 * math.sin(t * 5) - 0.205 * s ** 1.9, r * math.sin(a) + 0.012 - 0.10 * s ** 1.6, 1.612 + 0.50 * t - 0.165 * s ** 3 + r * 0.7 * math.cos(a) * s)
    V, Q = rejilla(52, 44, sombrero, True)
    F.pon('sombrero', 'fieltro', *afina(V, Q, 2500, 0, 0, 1))
    F.pon('cinta', 'oro', *afina(*corona(0.1075, 1.622, 1.652, 0.012, 1.05), 260))

    # Melena: por la espalda, por encima de la esclavina.
    azar = random.Random(11)
    estria = lambda X, Y, Z: 0.0040 * np.sin(np.arctan2(X, 0.05 - Y) * 44 + 3.2 * np.sin(Z * 13) + 1.5 * np.sin(Z * 29 + X * 30)) + 0.0022 * np.sin(np.arctan2(X, 0.05 - Y) * 97 + 5 * np.sin(Z * 9))
    masa = Barro(0.0045)
    masa.pon(ondula(elip((0, 0.004, 1.560), (0.092, 0.108, 0.100)), estria))
    for i, (x, largo_, o) in enumerate(((-0.070, 1.20, 0.012), (-0.038, 1.10, -0.014), (0.0, 1.075, 0.010), (0.036, 1.12, -0.012), (0.072, 1.18, 0.014))):
        pts = curva([(x * 0.9, -0.040 - 0.03 * (1 - abs(x) / 0.08), 1.56), (x * 1.25 + o, -0.085, 1.45), (x * 1.40 - o, -0.128, 1.35), (x * 1.30 + o * 1.4, -0.148, 1.25), (x * 1.0 - o, -0.150, largo_)], 9)
        masa.pon(ondula(tubo(pts, [0.050, 0.050, 0.049, 0.047, 0.043, 0.037, 0.029, 0.018, 0.006]), estria), 0.022)
    F.barro('melena', 'pelo', masa, 3400, 0)
    guias = []
    for i in range(40):
        x, o, l = azar.uniform(-0.120, 0.120), azar.uniform(-0.014, 0.014), azar.uniform(0.05, 0.16)
        guias.append([(x * 0.72, -0.075, 1.56), (x * 0.95 + o, -0.120, 1.44), (x - o, -0.165, 1.32), (x * 1.05 + o, -0.186, 1.20), (x * 0.85 - o * 1.5, -0.178, 1.05 + l)])
    F.pon('mechones', 'pelo', *mechones(guias, lambda t: 0.0042 * (1 - t) ** 0.8 + 0.0003, 3, 7, 0.5))

    # Bastón: rama retorcida que agarra un cristal.
    madera = [barrido([(-0.455, 0.262, 0.0), (-0.440, 0.245, 0.45), (-0.437, 0.232, 0.85), (-0.425, 0.235, 1.215), (-0.428, 0.242, 1.50), (-0.432, 0.240, 1.665)], lambda t: 0.0135 + 0.004 * math.sin(t * 31) * math.sin(t * 13) + 0.004 * t, 7, 34)]
    for i in range(5):
        a = i * 2 * math.pi / 5 + 0.3
        q = lambda r, z, g: (-0.432 + r * math.cos(a + g), 0.240 + r * math.sin(a + g), z)
        madera.append(barrido([q(0.004, 1.63, 0), q(0.036, 1.685, 0.3), q(0.052, 1.745, 0.8), q(0.040, 1.810, 1.4), q(0.014, 1.850 + 0.02 * (i % 2), 2.0)], lambda t: 0.0095 * (1 - t) ** 0.7 + 0.002, 5, 12))
    F.pon('baston', 'madera', *afina(*suma(madera), 1500))
    k = [(-0.432 + r * math.cos(a), 0.240 + r * math.sin(a), z) for r, z in ((0.017, 1.700), (0.026, 1.752)) for a in np.arange(6) * math.pi / 3]
    k += [(-0.432, 0.240, 1.672), (-0.432, 0.240, 1.822)]
    F.pon('cristal', 'cristal', *sueltas(k, [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)] + [((i + 1) % 6, i, 12) for i in range(6)] + [(6 + i, 6 + (i + 1) % 6, 13) for i in range(6)]))

    # Cinturón, bolsa y un tubo de pergaminos cruzado.
    cinto = Barro(0.005)
    cinto.pon(aro((0, 0, 1.040), 0.132, 0.011, None, 0.80)).pon(aro((0.012, -0.004, 1.018), 0.137, 0.009, giro(4, 7), 0.80), 0.002)
    cinto.pon(elip((0.125, -0.070, 0.955), (0.042, 0.032, 0.050)), 0.004).pon(elip((0.125, -0.072, 1.000), (0.026, 0.022, 0.014)), 0.006)
    cinto.pon(cono((-0.180, -0.115, 0.915), (0.030, -0.140, 0.985), 0.023, 0.023))
    for t in (0.06, 0.5, 0.94):
        c = V3(-0.180, -0.115, 0.915) * (1 - t) + V3(0.030, -0.140, 0.985) * t
        cinto.pon(aro(c, 0.0235, 0.0045, marco((0.21, -0.025, 0.07))), 0.001)
    F.barro('cinto', 'cuero', cinto, 1100, 1)
    return F


def corona(r, z0, z1, y, oval, n=40, g=0.006):
    """Una banda alrededor de algo: cinta, aro del casco."""
    V, C = [], []
    for i in range(n):
        a = 2 * math.pi * i / n
        for R, z in ((r, z0), (r + g, z0), (r + g, z1), (r, z1)):
            V.append((R * math.cos(a), R * oval * math.sin(a) + y, z))
    for i in range(n):
        for k in range(4):
            a, b = i * 4, (i + 1) % n * 4
            C.append((a + k, b + k, b + (k + 1) % 4, a + (k + 1) % 4))
    return np.array(V), C


# -------------------------------------------------------------------------------------- ENANO
def enano():
    F = Figura('enano')
    HD, HI = V3(0.262, -0.005, 1.030), V3(-0.262, -0.005, 1.030)
    CD, MD = V3(0.395, -0.050, 0.810), V3(0.455, 0.120, 0.760)
    CI, MI = V3(-0.375, -0.055, 0.800), V3(-0.375, 0.060, 0.600)
    tronco = [elip((0, 0, 0.66), (0.225, 0.180, 0.150)), elip((0, 0.015, 0.82), (0.245, 0.215, 0.185)), elip((0, 0, 0.96), (0.262, 0.190, 0.165)), cono((-0.20, -0.01, 1.045), (0.20, -0.01, 1.045), 0.085, 0.085)]
    ropa = Barro(0.007)
    for f in tronco:
        ropa.pon(f, 0.05)
    ropa.pon(cono((0, 0, 1.05), (0, 0.01, 1.16), 0.115, 0.085), 0.03)
    # Pantalón ancho metido en la bota.
    arr = lambda X, Y, Z: 0.006 * np.sin(Z * 85 + X * 24 + 1.8 * np.sin(X * 19 + Y * 23)) + 0.003 * np.sin(Z * 41 - Y * 37)
    for s, K, T in ((1, V3(0.170, 0.030, 0.330), V3(0.185, -0.020, 0.14)), (-1, V3(-0.165, 0.010, 0.330), V3(-0.180, -0.045, 0.14))):
        ropa.pon(ondula(cono((s * 0.120, 0, 0.60), K, 0.125, 0.098), arr), 0.03)
        ropa.pon(ondula(cono(K, T + V3(0, 0, 0.13), 0.098, 0.088), arr), 0.03)
    F.barro('ropa', 'ropa', ropa, 1300)

    botas = Barro(0.006)
    for s, T, f in ((1, V3(0.185, -0.020, 0.13), (0.38, 1)), (-1, V3(-0.180, -0.045, 0.13), (-0.42, 1))):
        bota(botas, T, f, 1.32, 0.02)
        botas.pon(cono(T, T + V3(0, 0, 0.09), 0.066, 0.080), 0.02)
        botas.pon(ondula(cono(T + V3(0, 0, 0.09), T + V3(0, 0, 0.135), 0.092, 0.098), lambda X, Y, Z: 0.006 * np.sin(np.arctan2(Y + 0.03, np.abs(X) - 0.183) * 9 + Z * 30)), 0.008)
        botas.pon(aro(T + V3(0, 0, 0.045), 0.070, 0.009, giro(6)), 0.003)
    F.barro('botas', 'cuero', botas, 1500)

    # Falda de malla, con caída.
    def faldon(u, v):
        a = 2 * math.pi * u
        r = 1 + 0.03 * v * math.sin(a * 11 + 1)
        return ((0.235 + 0.055 * v) * r * math.cos(a), (0.195 + 0.060 * v) * r * math.sin(a), 0.735 - 0.315 * v)
    V, Q = rejilla(96, 24, faldon, True)
    V = simula(V, Q, {i: 1.0 for i in range(96)}, [afina(*ropa.saca(), 3000)], 34, viento=0.6, rigida=0.15, masa=1.2, propia=False)
    F.pon('faldon', 'cota', *afina(V, Q, 1500, 1, 0.4))

    brazos = Barro(0.0055)
    guarda = Barro(0.0055)
    for s, H, C, M in ((1, HD, CD, MD), (-1, HI, CI, MI)):
        brazos.pon(cono(H, C, 0.092, 0.074), 0.03).pon(elip(H * 0.45 + C * 0.55 + V3(s * 0.012, -0.012, 0), (0.078, 0.082, 0.095)), 0.03)
        d = uni(M - C)
        brazos.pon(cono(C, M, 0.070, 0.050), 0.02)
        L = np.linalg.norm(M - C)
        guarda.pon(cono(C + d * L * 0.30, M - d * 0.012, 0.074, 0.055))
        for t in (0.30, 0.62, 0.92):
            guarda.pon(aro(C + d * L * t, 0.0745 - (t - 0.30) * 0.028, 0.0075, marco(d)), 0.002)
    F.barro('brazos', 'cota', brazos, 1200)
    F.barro('brazales', 'cuero', guarda, 900)
    piel = Barro(0.005)
    mango = V3(0.500, 0.185, 0.770)
    mu = mano(piel, mango, (0.05, 0, 1), (0.65, -0.75, 0), 1.28, 0.017)
    piel.pon(cono(MD, mu, 0.044, 0.038), 0.012)
    cin = MI + V3(-0.004, 0.025, -0.075)
    mu = mano(piel, cin, (0.1, 1, 0.1), (-1, 0, 0.1), 1.25, 0.012)
    piel.pon(cono(MI, mu + V3(0, 0, 0.02), 0.042, 0.038), 0.014)
    piel.pon(elip((0, 0.030, 1.235), (0.098, 0.112, 0.125)))
    F.barro('piel', 'piel', piel, 1300)

    # Casco de placas remachadas, con cuernos cortos y cortina de malla.
    casco = Barro(0.005)
    casco.pon(corta(elip((0, 0.022, 1.262), (0.124, 0.142, 0.142)), (0, 0, 1.215), (0, 0, -1)))
    for m in (None, giro(0, 0, 90)):
        casco.pon(corta(elip((0, 0.022, 1.262), (0.131, 0.0145, 0.149) if m is None else (0.149, 0.0145, 0.149), m), (0, 0, 1.24), (0, 0, -1)), 0.002)
    casco.pon(corta(corta(elip((0, 0.022, 1.262), (0.134, 0.152, 0.152)), (0, 0, 1.252), (0, 0, 1)), (0, 0, 1.212), (0, 0, -1)), 0.002)
    for i in range(18):
        a = 2 * math.pi * i / 18
        casco.pon(elip((0.133 * math.cos(a), 0.022 + 0.151 * math.sin(a), 1.232), (0.0075, 0.0075, 0.0075)), 0.001)
    casco.pon(cono((0, 0.022, 1.40), (0, 0.022, 1.432), 0.016, 0.006), 0.008)
    cuerno = []
    for s in (-1, 1):
        casco.pon(cono((s * 0.112, 0.022, 1.285), (s * 0.150, 0.022, 1.298), 0.034, 0.030), 0.006)
        cuerno.append(barrido([(s * 0.135, 0.022, 1.292), (s * 0.195, 0.018, 1.312), (s * 0.230, 0.008, 1.358), (s * 0.234, -0.010, 1.412), (s * 0.216, -0.026, 1.455)], lambda t: 0.027 * (1 - t) ** 0.75 + 0.0016 + 0.0013 * math.sin(t * 70) * (1 - t), 9, 26))
    F.barro('casco', 'hierro', casco, 2000)
    F.pon('cuernos', 'hueso', *suma(cuerno))
    def cortina(u, v):
        a = math.radians(-200 + 220 * u)
        r = 0.126 + 0.040 * v + 0.004 * math.sin(u * 60) * v
        return (r * math.cos(a), 0.022 + r * 1.12 * math.sin(a), 1.222 - 0.125 * v)
    F.pon('cortina', 'cota', *rejilla(46, 7, cortina))

    # Piel de lobo sobre los hombros, mechón a mechón.
    manto = Barro(0.008)
    manto.pon(cono((-0.245, -0.02, 1.085), (0.245, -0.02, 1.085), 0.112, 0.112)).pon(elip((0, -0.085, 1.02), (0.265, 0.155, 0.135)), 0.05).pon(aro((0, 0.0, 1.135), 0.125, 0.045), 0.03)
    for s in (-1, 1):
        manto.pon(elip((s * 0.310, -0.02, 1.035), (0.100, 0.125, 0.105)), 0.04)
    manto.quita(elip((0, 0.21, 1.05), (0.17, 0.17, 0.24)), 0.03)
    va, ta = afina(*manto.saca(), 900, 3)
    F.pon('manto', 'pelaje', va, ta)
    azar = random.Random(8)
    nrm = np.cross(va[ta[:, 1]] - va[ta[:, 0]], va[ta[:, 2]] - va[ta[:, 0]])
    area = np.linalg.norm(nrm, axis=1)
    acum = np.cumsum(area) / area.sum()
    pelos = []
    for i in range(680):
        c = int(np.searchsorted(acum, (i + azar.random()) / 680))
        a, b = azar.random(), azar.random()
        if a + b > 1:
            a, b = 1 - a, 1 - b
        p = va[ta[c, 0]] * (1 - a - b) + va[ta[c, 1]] * a + va[ta[c, 2]] * b
        n = nrm[c] / area[c]
        if p[1] > 0.12:
            continue
        cae = V3(0, 0, -1.25) + V3(p[0] * 1.3, -0.30, 0)
        cae = uni(cae - n * (cae @ n) + V3(azar.uniform(-0.3, 0.3), azar.uniform(-0.2, 0.2), azar.uniform(-0.2, 0.2)))
        L = azar.uniform(0.045, 0.080)
        v, f = barrido([p - n * 0.006, p + n * 0.010 + cae * L * 0.5, p + n * 0.003 + cae * L * 1.15], lambda t: 0.0148 * (1 - t) ** 0.7 + 0.0005, 3, 3, 0.5, tuple(n))
        pelos.append((v, f[:-2]))
    F.pon('pelaje', 'pelaje', *suma(pelos))

    # Mochila, petate, cuerda y sartén.
    M = Barro(0.006)
    M.pon(caja((0, -0.310, 0.770), (0.165, 0.092, 0.180), 0.055)).pon(elip((0, -0.345, 0.70), (0.165, 0.092, 0.120)), 0.03)
    M.pon(caja((0, -0.345, 0.900), (0.172, 0.082, 0.050), 0.040, giro(-14)), 0.004)  # solapa
    M.pon(caja((0, -0.408, 0.690), (0.088, 0.040, 0.075), 0.030), 0.006)
    M.pon(caja((0, -0.415, 0.745), (0.094, 0.042, 0.022), 0.018), 0.002)
    for s in (-1, 1):
        M.pon(caja((s * 0.180, -0.300, 0.690), (0.042, 0.062, 0.085), 0.030), 0.006)
        M.pon(caja((s * 0.075, -0.418, 0.850), (0.0125, 0.020, 0.080), 0.006, giro(-9)), 0.002)
        M.pon(tubo([(s * 0.115, -0.250, 0.93), (s * 0.150, -0.140, 1.150), (s * 0.165, 0.02, 1.185), (s * 0.170, 0.14, 1.08)], [0.017] * 4))
    F.barro('mochila', 'cuero', M, 1900)
    P = Barro(0.006)
    espiral = lambda X, Y, Z: 0.0045 * np.sin(np.sqrt((Y + 0.315) ** 2 + (Z - 1.005) ** 2) * 330) * (np.abs(X) > 0.205) + 0.003 * np.sin(np.arctan2(Z - 1.005, Y + 0.315) * 5 + X * 25)
    P.pon(ondula(caja((0, -0.315, 1.005), (0.222, 0.078, 0.078), 0.077), espiral))
    F.barro('petate', 'manta', P, 1300, 1)
    C = [barrido([(x, -0.315 + 0.084 * math.cos(a), 1.005 + 0.084 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 13)], lambda t: 0.0085, 5, 26) for x in (-0.115, 0.115)]
    for j in range(4):
        C.append(barrido([(0.232 + 0.014 * (j % 2), -0.300 + (0.070 + 0.004 * j) * math.cos(a), 0.790 + (0.105 + 0.006 * j) * math.sin(a)) for a in np.linspace(j, j + 2 * math.pi, 15)], lambda t: 0.0078, 5, 28))
    F.pon('cuerda', 'cuerda', *suma(C))
    S = Barro(0.005)
    cs, ms = V3(-0.240, -0.325, 0.720), marco((-1, -0.25, 0), (0, 0, 1))
    S.pon(corta(corta(elip(cs, (0.088, 0.088, 0.040), ms), cs, (1, 0.25, 0)), cs + V3(-0.022, 0, 0), (-1, -0.25, 0)))
    S.pon(cono(cs + V3(0, 0, 0.080), cs + V3(0.02, 0, 0.235), 0.0085, 0.0085), 0.004)
    F.barro('sarten', 'hierro', S, 420, 1)

    # Hacha de dos filos, con la contera en el suelo.
    eje = [(0.520, 0.200, 0.0), (0.500, 0.185, 0.77), (0.490, 0.178, 1.29)]
    F.pon('mango', 'madera', *barrido(eje, lambda t: 0.0165 + 0.002 * math.sin(t * 9), 8, 12))
    H = Barro(0.005)
    ch, mh = V3(0.4925, 0.179, 1.165), marco((0.0, 1, 0), (0, 0, 1))
    media = [(0.012, 0.030), (0.070, 0.040), (0.128, 0.098), (0.168, 0.135), (0.196, 0.060), (0.203, 0.0), (0.196, -0.060), (0.168, -0.135), (0.128, -0.098), (0.070, -0.040), (0.012, -0.030)]
    pala = poligono(media + [(-x, -y) for x, y in media], ch, mh, 0, 0.012)
    afilado = lambda X, Y, Z: -np.maximum(0, np.abs((X - ch[0])) - 0.08) * 0.085
    H.pon((lambda X, Y, Z: np.maximum(pala[0](X, Y, Z), np.abs(Y - ch[1]) - 0.0135 - afilado(X, Y, Z)), pala[1], pala[2]))
    H.pon(caja(ch, (0.028, 0.026, 0.052), 0.010), 0.004).pon(cono(ch + V3(0, 0, 0.05), ch + V3(0, 0, 0.165), 0.015, 0.002), 0.006)
    H.pon(cono((0.520, 0.200, 0.0), (0.518, 0.198, 0.05), 0.019, 0.021))
    F.barro('hacha', 'acero', H, 1200, 1)
    # Trenza que asoma bajo el casco.
    T = []
    for f in (0, 2.1, 4.2):
        T.append(barrido([(0.018 * math.sin(t * 15 + f), -0.150 - 0.075 * min(1, t * 2.2) - 0.012 * abs(math.cos(t * 15 + f)), 1.150 - 0.16 * t) for t in np.linspace(0, 1, 12)], lambda t: 0.0175 * (1 - 0.45 * t), 5, 24))
    F.pon('trenza', 'pelo', *suma(T))
    return F


# -------------------------------------------------------------------------------- EXPLORADORA
def exploradora():
    F = Figura('exploradora')
    HD, HI = V3(0.175, -0.010, 1.400), V3(-0.175, -0.010, 1.400)
    CD, MD = V3(0.270, -0.060, 1.150), V3(0.385, 0.135, 1.085)
    CI, MI = V3(-0.235, -0.070, 1.140), V3(-0.215, 0.060, 0.925)
    z = (0.94, 1.07, 1.24, 1.385)
    RD, RI, TD, TI = V3(0.135, 0.030, 0.500), V3(-0.085, 0.045, 0.505), V3(0.175, -0.050, 0.095), V3(-0.100, 0.040, 0.095)
    cuerpo = Barro(0.007)
    torso(cuerpo, z, 0.90, 0.92)
    tela = lambda X, Y, Z: 0.0025 * np.sin(Z * 120 + 1.9 * np.sin(X * 60 + Y * 30))
    for K, T, x in ((RD, TD, 0.092), (RI, TI, -0.088)):
        cuerpo.pon(cono((x, 0, 0.90), K, 0.086, 0.056), 0.03)
        cuerpo.pon(ondula(cono(K, K * 0.6 + T * 0.4, 0.056, 0.052), tela), 0.02)
    F.barro('calzas', 'ropa', cuerpo, 1500)
    botas = Barro(0.005)
    for K, T, f in ((RD, TD, (0.42, 1)), (RI, TI, (-0.18, 1))):
        bota(botas, T, f, 0.95)
        botas.pon(ondula(cono(T, K * 0.62 + T * 0.38, 0.043, 0.060), lambda X, Y, Z: 0.0022 * np.sin(Z * 130 + 2 * np.sin(X * 50 + Y * 40))), 0.01)
        botas.pon(elip(K * 0.55 + T * 0.45 + V3(0, -0.016, 0), (0.053, 0.053, 0.090)), 0.02)
        alto = K * 0.66 + T * 0.34
        botas.pon(cono(alto - V3(0, 0, 0.045), alto, 0.062, 0.067), 0.003)
        for t in (0.18, 0.42):
            botas.pon(aro(T * (1 - t) + K * t, 0.049 + 0.018 * t, 0.0055, giro(5, 6)), 0.002)
    F.barro('botas', 'cuero', botas, 1700)

    # Capa hasta media pierna, cerrada por delante solo en el cuello.
    molde = Barro(0.012)
    torso(molde, z, 0.92, 0.95)
    for H, C, M in ((HD, CD, MD), (HI, CI, MI)):
        molde.pon(cono(H, C, 0.058, 0.050), 0.02)
    molde.pon(cono(CI, MI, 0.048, 0.038), 0.02)
    for K, T, x in ((RD, TD, 0.092), (RI, TI, -0.088)):
        molde.pon(cono((x, 0, 0.90), K, 0.088, 0.060), 0.03).pon(cono(K, T, 0.060, 0.050), 0.03)
    def manto(u, v):
        a = -math.pi / 2 + (u - 0.5) * 2 * math.radians(148)
        s = min(1, v / 0.16)
        w = max(0, (v - 0.16) / 0.84)
        rx = 0.088 + 0.180 * math.sin(s * math.pi / 2) + 0.165 * w ** 0.85
        ry = 0.082 + 0.088 * math.sin(s * math.pi / 2) + 0.215 * w ** 0.85
        pl = 1 + (0.02 * s + 0.060 * w) * math.sin(a * 11 + 0.6 * math.sin(a * 2))
        return (rx * pl * math.cos(a), ry * pl * math.sin(a) - 0.012, 1.468 - 0.075 * (1 - math.cos(s * math.pi / 2)) - 0.985 * w)
    N = 126
    V, Q = rejilla(N, 84, manto)
    V = simula(V, Q, {i: 1.0 for i in range(N * 2)}, [afina(*molde.saca(), 5000)], 60, viento=4.5, lado=14, rigida=0.4, semilla=5)
    capa = afina(V, Q, 7200, 1, 0.4, 1)
    F.pon('capa', 'capa', *capa)

    # Capucha con costura, pico y el paño recogido en el cuello.
    H = Barro(0.0055)
    vuelo = lambda X, Y, Z: 0.0048 * np.sin(Z * 58 + 13 * Y + 1.6 * np.sin(X * 24)) * np.clip((1.66 - Z) * 6, 0.12, 1) + 0.0030 * np.sin(Z * 96 - 30 * np.abs(X) + 2 * np.sin(Y * 20)) * np.clip((1.62 - Z) * 6, 0, 1)
    H.pon(ondula(elip((0, 0.018, 1.612), (0.114, 0.138, 0.146)), vuelo))
    H.pon(ondula(elip((0, -0.075, 1.625), (0.066, 0.088, 0.098), giro(28)), vuelo), 0.06)
    H.pon(cono((0, -0.080, 1.690), (0, -0.165, 1.668), 0.048, 0.014), 0.055)
    H.pon(ondula(elip((0, -0.020, 1.500), (0.118, 0.118, 0.090)), vuelo), 0.05)
    H.pon(ondula(aro((0, -0.012, 1.458), 0.112, 0.034, giro(7), 0.92), lambda X, Y, Z: 0.0065 * np.sin(np.arctan2(Y, X) * 3 + Z * 105)), 0.030)
    H.pon(ondula(aro((0, -0.024, 1.425), 0.140, 0.026, giro(10), 0.86), lambda X, Y, Z: 0.006 * np.sin(np.arctan2(Y, X) * 5 + Z * 80 + 1)), 0.022)
    H.pon(tubo([(0, 0.075, 1.754), (0, 0.0, 1.762), (0, -0.075, 1.735), (0, -0.150, 1.676)], [0.0052] * 4), 0.004)
    H.quita(elip((0, 0.155, 1.60), (0.082, 0.130, 0.112)), 0.012)
    F.barro('capucha', 'capa', H, 3000)

    B = Barro(0.0055)
    d = uni(MD - CD)
    B.pon(ondula(cono(CD - d * 0.03, MD, 0.048, 0.034), tela))
    F.barro('manga', 'ropa', B, 260)
    G = Barro(0.0048)
    L = np.linalg.norm(MD - CD)
    G.pon(cono(CD + d * L * 0.36, MD - d * 0.01, 0.046, 0.037))
    for t in (0.36, 0.58, 0.80):
        G.pon(aro(CD + d * L * t, 0.0465 - (t - 0.36) * 0.016, 0.005, marco(d)), 0.002)
    arco = V3(0.420, 0.190, 1.080)
    mu = mano(G, arco, (0.04, 0.10, 1), (0.45, -0.9, 0), 0.95, 0.015)
    G.pon(cono(MD, mu, 0.030, 0.026), 0.01)
    F.barro('guante', 'cuero', G, 1300)

    # Arco recurvado, con su cuerda.
    q = lambda y, zz: arco + V3(0.04 * zz + 0.30 * y, 0.95 * y, zz)
    pts = [q(-0.135, -0.800), q(-0.165, -0.735), q(-0.125, -0.560), q(-0.030, -0.260), q(0, 0), q(-0.030, 0.260), q(-0.125, 0.560), q(-0.165, 0.735), q(-0.135, 0.800)]
    F.pon('arco', 'madera', *barrido(pts, lambda t: 0.0065 + 0.0095 * math.sin(math.pi * t) ** 0.8, 6, 44, 0.75))
    F.pon('cuerda', 'cuerda', *barrido([pts[1], (np.array(pts[1]) + pts[-2]) / 2, pts[-2]], lambda t: 0.0021, 4, 3))

    # Carcaj por encima de la capa, justo donde llega la tela.
    cv = capa[0]
    toca = lambda x, zz: cv[(np.abs(cv[:, 0] - x) < 0.05) & (np.abs(cv[:, 2] - zz) < 0.06)][:, 1].min()
    ab, ar = V3(-0.105, toca(-0.105, 1.00) - 0.045, 0.985), V3(0.105, toca(0.105, 1.34) - 0.040, 1.420)
    e = uni(ar - ab)
    C = Barro(0.005)
    C.pon(cono(ab, ar, 0.040, 0.052)).quita(caja(ar + e * 0.05, (0.08, 0.08, 0.05), 0.004, marco(e)), 0.002).quita(cono(ar - e * 0.06, ar + e * 0.05, 0.043, 0.046))
    for t in (0.04, 0.34, 0.90):
        C.pon(aro(ab + (ar - ab) * t, 0.041 + 0.012 * t, 0.0062, marco(e)), 0.002)
    F.barro('carcaj', 'cuero', C, 1300, 1)
    correa = [(-0.150, toca(-0.15, 0.98) - 0.010, 0.955), tuple(ab + V3(-0.02, 0.028, 0.02)), (0.02, toca(0.02, 1.2) - 0.008, 1.20), (0.125, toca(0.125, 1.36) - 0.010, 1.385), (0.165, -0.020, 1.475), (0.120, 0.090, 1.43)]
    F.pon('correa', 'cuero', *barrido(correa, lambda t: 0.017, 6, 20, 0.28, (0, -1, 0)))
    azar = random.Random(3)
    astil, pluma = [], []
    base = marco(e)
    for i in range(9):
        a, r = i * 2.4, 0.010 + 0.024 * (i / 9) ** 0.5
        p = ar - e * 0.10 + base[:, 0] * r * math.cos(a) + base[:, 1] * r * math.sin(a)
        f = uni(e + base[:, 0] * azar.uniform(-0.05, 0.05) + base[:, 1] * azar.uniform(-0.05, 0.05))
        l = azar.uniform(0.215, 0.265)
        astil.append(barrido([p, p + f * l / 2, p + f * l], lambda t: 0.0034, 4, 2))
        m = marco(f, (0.3, -1, 0.2))
        for g in range(3):
            u = m[:, 0] * math.cos(g * 2.094 + i) + m[:, 1] * math.sin(g * 2.094 + i)
            s = p + f * (l - 0.075)
            pluma.append((np.array([s, s + f * 0.012 + u * 0.015, s + f * 0.058 + u * 0.017, s + f * 0.070, s + f * 0.068]), [(0, 1, 2, 3, 4)]))
    F.pon('astiles', 'madera', *suma(astil))
    F.pon('plumas', 'plumas', *sueltas(*suma(pluma)))
    return F


if __name__ == '__main__':
    pedidos = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for nombre in pedidos or ['maga', 'paladin', 'enano', 'exploradora']:
        globals()[nombre]().guarda(os.path.join(DESTINO, f'heroe_{nombre}.glb'))
