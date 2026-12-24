import { lazy, Suspense } from 'react';

// Las pantallas grandes de quien dirige se descargan al abrirlas: quien solo juega no
// las carga nunca.
const diferida = (cargar, nombre) => {
  const Parte = lazy(() => cargar().then((m) => ({ default: m[nombre] })));
  return function Diferida(props) {
    return (
      <Suspense fallback={<p className="cp-vacio cp-hueco">Abriendo…</p>}>
        <Parte {...props} />
      </Suspense>
    );
  };
};

export const Historias = diferida(() => import('../historias/Historias.jsx'), 'Historias');
export const Mundo = diferida(() => import('./Mundo.jsx'), 'Mundo');
export const Generadores = diferida(() => import('./Generadores.jsx'), 'Generadores');
export const Biblioteca = diferida(() => import('../comunes/Biblioteca.jsx'), 'Biblioteca');
export const Escritorio = diferida(() => import('./Escritorio.jsx'), 'Escritorio');
