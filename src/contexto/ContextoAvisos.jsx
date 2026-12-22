import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

// Avisos y confirmaciones propios de la aplicación, en lugar de los diálogos
// nativos del navegador. Los nativos bloquean la pestaña entera, no se pueden
// vestir con el tema de cada modo y en el móvil salen como una alerta del
// sistema, que corta del todo la sensación de estar en una aplicación.
//
// Se expone `avisar` (mensajes que se van solos) y `confirmar` (promesa que
// resuelve a true o false), de modo que sustituir un `window.confirm` sea
// cambiar `if (window.confirm(x))` por `if (await confirmar(x))`.

const ContextoAvisos = createContext(null);

const DURACION_POR_DEFECTO = 5000;

const ICONOS = {
  exito: CheckCircle2,
  error: XCircle,
  aviso: AlertTriangle,
  info: Info,
};

export function useAvisos() {
  const contexto = useContext(ContextoAvisos);
  if (!contexto) {
    throw new Error('useAvisos necesita que <ProveedorAvisos> envuelva al componente.');
  }
  return contexto;
}

export function ProveedorAvisos({ children }) {
  const [avisos, setAvisos] = useState([]);
  const [peticion, setPeticion] = useState(null);
  const temporizadores = useRef(new Map());

  const cerrar = useCallback((id) => {
    setAvisos((anteriores) => anteriores.filter((a) => a.id !== id));
    const t = temporizadores.current.get(id);
    if (t) {
      clearTimeout(t);
      temporizadores.current.delete(id);
    }
  }, []);

  const mostrar = useCallback(
    (tono, texto, opciones = {}) => {
      if (!texto) return null;
      const id = `aviso-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const duracion = opciones.duracion ?? (tono === 'error' ? 8000 : DURACION_POR_DEFECTO);
      // Se limita la pila para que un fallo en bucle no llene la pantalla.
      setAvisos((anteriores) => [...anteriores.slice(-3), { id, tono, texto, titulo: opciones.titulo }]);
      if (duracion > 0) {
        temporizadores.current.set(id, setTimeout(() => cerrar(id), duracion));
      }
      return id;
    },
    [cerrar]
  );

  // Se limpian los temporizadores pendientes al desmontar.
  useEffect(() => {
    const mapa = temporizadores.current;
    return () => {
      mapa.forEach((t) => clearTimeout(t));
      mapa.clear();
    };
  }, []);

  const avisar = useMemo(
    () => ({
      exito: (texto, opciones) => mostrar('exito', texto, opciones),
      error: (texto, opciones) => mostrar('error', texto, opciones),
      aviso: (texto, opciones) => mostrar('aviso', texto, opciones),
      info: (texto, opciones) => mostrar('info', texto, opciones),
    }),
    [mostrar]
  );

  // Devuelve una promesa que resuelve a true si el usuario confirma. Acepta
  // una cadena suelta para los casos sencillos.
  const confirmar = useCallback((opciones) => {
    const config = typeof opciones === 'string' ? { mensaje: opciones } : opciones || {};
    return new Promise((resolver) => {
      setPeticion({
        titulo: config.titulo || '¿Seguro?',
        mensaje: config.mensaje || '',
        detalle: config.detalle || '',
        textoConfirmar: config.textoConfirmar || 'Confirmar',
        textoCancelar: config.textoCancelar || 'Cancelar',
        peligro: config.peligro ?? true,
        resolver,
      });
    });
  }, []);

  const responder = useCallback(
    (respuesta) => {
      setPeticion((actual) => {
        actual?.resolver(respuesta);
        return null;
      });
    },
    []
  );

  const valor = useMemo(() => ({ avisar, confirmar, cerrarAviso: cerrar }), [avisar, confirmar, cerrar]);

  return (
    <ContextoAvisos.Provider value={valor}>
      {children}
      <PilaAvisos avisos={avisos} onCerrar={cerrar} />
      <DialogoConfirmacion peticion={peticion} onResponder={responder} />
    </ContextoAvisos.Provider>
  );
}

// -----------------------------------------------------------------------------
// Pila de avisos
// -----------------------------------------------------------------------------

function PilaAvisos({ avisos, onCerrar }) {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="app-avisos" role="region" aria-label="Avisos">
      {avisos.map((aviso) => {
        const Icono = ICONOS[aviso.tono] || Info;
        return (
          <div
            key={aviso.id}
            className={`app-aviso app-aviso-${aviso.tono}`}
            role={aviso.tono === 'error' ? 'alert' : 'status'}
            aria-live={aviso.tono === 'error' ? 'assertive' : 'polite'}
          >
            <Icono className="app-aviso-icono" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              {aviso.titulo && <p className="app-aviso-titulo">{aviso.titulo}</p>}
              <p className="app-aviso-texto">{aviso.texto}</p>
            </div>
            <button type="button" onClick={() => onCerrar(aviso.id)} aria-label="Cerrar aviso" className="app-aviso-cerrar">
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>,
    document.body
  );
}

// -----------------------------------------------------------------------------
// Diálogo de confirmación
// -----------------------------------------------------------------------------

function DialogoConfirmacion({ peticion, onResponder }) {
  const botonCancelar = useRef(null);

  // En una acción destructiva el foco empieza en «Cancelar»: así un Intro
  // despistado no borra nada.
  useEffect(() => {
    if (peticion) botonCancelar.current?.focus();
  }, [peticion]);

  useEffect(() => {
    if (!peticion) return undefined;
    const alPulsar = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onResponder(false);
      }
    };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [peticion, onResponder]);

  if (!peticion || typeof document === 'undefined') return null;

  return createPortal(
    <div className="app-velo" onClick={() => onResponder(false)}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="titulo-confirmacion"
        aria-describedby={peticion.mensaje ? 'mensaje-confirmacion' : undefined}
        className="app-dialogo"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span className={`app-dialogo-icono ${peticion.peligro ? 'es-peligro' : ''}`} aria-hidden="true">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="titulo-confirmacion" className="app-dialogo-titulo">
              {peticion.titulo}
            </h2>
            {peticion.mensaje && (
              <p id="mensaje-confirmacion" className="app-dialogo-mensaje">
                {peticion.mensaje}
              </p>
            )}
            {peticion.detalle && <p className="app-dialogo-detalle">{peticion.detalle}</p>}
          </div>
        </div>

        <div className="app-dialogo-pie">
          <button type="button" ref={botonCancelar} onClick={() => onResponder(false)} className="app-dialogo-cancelar">
            {peticion.textoCancelar}
          </button>
          <button
            type="button"
            onClick={() => onResponder(true)}
            className={`app-dialogo-confirmar ${peticion.peligro ? 'es-peligro' : ''}`}
          >
            {peticion.textoConfirmar}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
