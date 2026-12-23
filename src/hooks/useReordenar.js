import { useCallback, useEffect, useRef, useState } from 'react';

const BORDE = 56; // píxeles junto al borde en los que la lista se desplaza sola

// Todo lo que puede desplazar la lista: ella misma si tiene barra propia, sus
// contenedores y, por último, la página.
const desplazables = (nodo) => {
  const cajas = [];
  for (let n = nodo; n && n !== document.body; n = n.parentElement) {
    if (n.scrollHeight > n.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(n).overflowY)) cajas.push(n);
  }
  return [...cajas, document.scrollingElement];
};

/**
 * Lista que se ordena arrastrando un asa, con ratón, dedo o teclado. Todo va por
 * identificador y nunca por posición: así da igual que la lista esté filtrada.
 * Cada fila lleva `data-orden={id}` y cada asa, `{...asa(id)}`.
 * `alMover(id, vecino, despues)` recibe junto a quién se ha dejado.
 */
export function useReordenar(alMover) {
  const lista = useRef(null);
  const gesto = useRef(null);
  const [arrastre, setArrastre] = useState(null); // { id, vecino, despues }
  const avisar = useRef(alMover);
  useEffect(() => {
    avisar.current = alMover;
  });

  const filas = () => [...(lista.current?.querySelectorAll('[data-orden]') || [])];

  const situar = useCallback((y) => {
    const { id } = gesto.current;
    const otras = filas().filter((f) => f.dataset.orden !== id);
    if (!otras.length) return;
    const siguiente = otras.find((f) => {
      const r = f.getBoundingClientRect();
      return y < r.top + r.height / 2;
    });
    const destino = siguiente ? { vecino: siguiente.dataset.orden, despues: false } : { vecino: otras.at(-1).dataset.orden, despues: true };
    gesto.current.destino = destino;
    setArrastre({ id, ...destino });
  }, []);

  const terminar = useCallback((dejar) => {
    const g = gesto.current;
    if (!g) return;
    gesto.current = null;
    cancelAnimationFrame(g.cuadro);
    setArrastre(null);
    if (dejar && g.destino) avisar.current(g.id, g.destino.vecino, g.destino.despues);
  }, []);

  // Cerca de un borde la lista corre sola, también con el dedo quieto. Solo hacia
  // donde se arrastra: así se puede coger una fila que ya estaba junto al borde.
  const correr = useCallback(() => {
    const g = gesto.current;
    if (!g) return;
    // Si la lista ya ha llegado a su tope, sigue la página: en un móvil el final
    // puede quedar por debajo de la pantalla.
    const corrida =
      g.movido &&
      g.cajas.some((caja) => {
        const r = caja === document.scrollingElement ? { top: 0, bottom: window.innerHeight } : caja.getBoundingClientRect();
        const [arriba, abajo] = [Math.max(r.top, 0), Math.min(r.bottom, window.innerHeight)];
        const paso = g.y < arriba + BORDE ? g.y - arriba - BORDE : g.y > abajo - BORDE ? g.y - abajo + BORDE : 0;
        if (!paso || Math.sign(paso) !== Math.sign(g.y - g.inicio)) return false;
        const antes = caja.scrollTop;
        caja.scrollTop += Math.sign(paso) * Math.max(1, Math.min(14, Math.abs(paso) / 4));
        return caja.scrollTop !== antes;
      });
    if (corrida) situar(g.y);
    g.cuadro = requestAnimationFrame(correr);
  }, [situar]);

  useEffect(() => () => cancelAnimationFrame(gesto.current?.cuadro), []);

  const asa = (id) => ({
    onPointerDown: (e) => {
      if (e.button) return;
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.focus({ preventScroll: true });
      e.currentTarget.setPointerCapture(e.pointerId);
      gesto.current = { id: String(id), y: e.clientY, inicio: e.clientY, movido: false, cajas: desplazables(lista.current) };
      setArrastre({ id: String(id) });
      gesto.current.cuadro = requestAnimationFrame(correr);
    },
    onPointerMove: (e) => {
      const g = gesto.current;
      if (!g) return;
      g.y = e.clientY;
      if (!g.movido && Math.abs(g.y - g.inicio) < 5) return;
      g.movido = true;
      situar(g.y);
    },
    onPointerUp: () => terminar(true),
    onPointerCancel: () => terminar(false),
    onClick: (e) => e.stopPropagation(),
    onKeyDown: (e) => {
      if (e.key === 'Escape' && gesto.current) return terminar(false);
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      const orden = filas().map((f) => f.dataset.orden);
      const i = orden.indexOf(String(id));
      const vecino = orden[i + (e.key === 'ArrowUp' ? -1 : 1)];
      if (vecino) avisar.current(String(id), vecino, e.key === 'ArrowDown');
    },
  });

  // Dónde caería la fila: para pintar la raya.
  const senal = (id) => {
    if (!arrastre) return '';
    if (arrastre.id === String(id)) return 'orden-cogido';
    if (arrastre.vecino === String(id)) return arrastre.despues ? 'orden-debajo' : 'orden-encima';
    return '';
  };

  return { lista, asa, senal, arrastrando: Boolean(arrastre) };
}

/** Coloca un elemento junto a otro. Devuelve la misma lista si no cambia nada. */
export function recolocar(elementos, idDe, id, vecino, despues) {
  const de = elementos.findIndex((x) => String(idDe(x)) === String(id));
  if (de < 0 || String(id) === String(vecino)) return elementos;
  const resto = elementos.filter((_, i) => i !== de);
  const junto = resto.findIndex((x) => String(idDe(x)) === String(vecino));
  if (junto < 0) return elementos;
  const a = junto + (despues ? 1 : 0);
  if (a === de) return elementos;
  return [...resto.slice(0, a), elementos[de], ...resto.slice(a)];
}
