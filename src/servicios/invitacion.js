import { SISTEMA_DND, SISTEMA_JUJUTSU } from '../dominio/sistemas.js';

// Enlace para entrar en una campaña: /?unirse=CODIGO&modo=jujutsu. El código se
// aparta nada más cargar, para que sobreviva al inicio de sesión y no se quede
// en la barra de direcciones.
const CLAVE = 'invitacion_pendiente';

const recoger = () => {
  try {
    const url = new URL(window.location.href);
    const codigo = url.searchParams.get('unirse')?.trim().toUpperCase();
    if (codigo && /^[A-Z0-9-]{4,20}$/.test(codigo)) {
      const modo = url.searchParams.get('modo') === SISTEMA_JUJUTSU ? SISTEMA_JUJUTSU : SISTEMA_DND;
      // En el almacén local y no en el de la pestaña: entrar con Google puede volver en otra.
      localStorage.setItem(CLAVE, JSON.stringify({ codigo, modo, hora: Date.now() }));
      url.searchParams.delete('unirse');
      url.searchParams.delete('modo');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
    const guardada = JSON.parse(localStorage.getItem(CLAVE));
    return guardada && Date.now() - guardada.hora < 3600_000 ? guardada : null;
  } catch {
    return null;
  }
};

export const invitacionPendiente = typeof window === 'undefined' ? null : recoger();

export function olvidarInvitacion() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    /* sin almacenamiento no hay nada que olvidar */
  }
}

export const enlaceInvitacion = (codigo, sistema) =>
  `${window.location.origin}/?unirse=${encodeURIComponent(codigo)}${sistema === SISTEMA_JUJUTSU ? `&modo=${SISTEMA_JUJUTSU}` : ''}`;
