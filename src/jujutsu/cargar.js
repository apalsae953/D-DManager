// Punto único de carga del módulo de Jujutsu: lo usan <App> para pintarlo y la
// entrada para saber cuándo puede retirarse. El navegador lo descarga una vez.
export const cargarJujutsu = () => import('./AppJujutsu.jsx').then((modulo) => ({ default: modulo.AppJujutsu }));
