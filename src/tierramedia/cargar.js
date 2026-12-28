// Punto único de carga del módulo de Tierra Media: lo usan <App> para pintarlo y la
// entrada para saber cuándo puede retirarse. El navegador lo descarga una vez.
export const cargarTierraMedia = () => import('./AppTierraMedia.jsx').then((modulo) => ({ default: modulo.AppTierraMedia }));
