import { useEffect, useMemo, useRef, useState } from 'react';
import { Backpack, Check, ChevronLeft, ChevronRight, Dices, Scroll, Shield, Sparkles, Swords, User } from 'lucide-react';
import '../../estilos/creador.css';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { CARACTERISTICAS, caracteristicasTotales, conjurosPorElegir, conjurosQueFaltan, DATOS_INICIALES, fichaDelCreador } from '../../dominio/creador.js';
import { useDatosPersonalizados } from '../../hooks/useDatosPersonalizados.js';
import { recalcularPersonaje } from '../../motor/index.js';
import { LaminaHeroe } from './LaminaHeroe.jsx';
import { PasoConjuros } from './PasoConjuros.jsx';
import { PasoCaracteristicas, PasoEquipo, PasoIdentidad, PasoResumen } from './PasosFicha.jsx';
import { PasoClase, PasoRaza, PasoTrasfondo } from './PasosOrigen.jsx';

// El de conjuros solo sale si a nivel 1 hay alguno que elegir.
const TODOS = [
  { id: 'identidad', etiqueta: 'Identidad', titulo: '¿Quién es?', Icono: User, Contenido: PasoIdentidad },
  { id: 'raza', etiqueta: 'Raza', titulo: '¿De qué linaje viene?', Icono: Shield, Contenido: PasoRaza },
  { id: 'clase', etiqueta: 'Clase', titulo: '¿A qué se dedica?', Icono: Swords, Contenido: PasoClase },
  { id: 'caracteristicas', etiqueta: 'Características', titulo: '¿Qué se le da bien?', Icono: Dices, Contenido: PasoCaracteristicas },
  { id: 'conjuros', etiqueta: 'Conjuros', titulo: '¿Qué magia conoce?', Icono: Sparkles, Contenido: PasoConjuros },
  { id: 'trasfondo', etiqueta: 'Trasfondo', titulo: '¿Qué hacía antes?', Icono: Scroll, Contenido: PasoTrasfondo },
  { id: 'equipo', etiqueta: 'Equipo', titulo: '¿Qué lleva encima?', Icono: Backpack, Contenido: PasoEquipo },
  { id: 'resumen', etiqueta: 'Revisión', titulo: 'Tu héroe está listo', Icono: Check, Contenido: PasoResumen },
];

export function CreadorPersonaje({ alGuardar, alCancelar, misPartidasJugador = [], partidaActual = null }) {
  const { avisar, confirmar } = useAvisos();
  const personalizados = useDatosPersonalizados();
  const [datos, setDatos] = useState(() => ({ ...DATOS_INICIALES, partida_id: partidaActual?.id || '' }));
  const [paso, setPaso] = useState(0);
  const [masLejos, setMasLejos] = useState(0); // hasta dónde se ha llegado
  const [guardando, setGuardando] = useState(false);

  const cambiar = (parte) => setDatos((antes) => ({ ...antes, ...parte }));
  const raza = personalizados.razas.find((r) => r.nombre === datos.raza) || personalizados.razas[0];
  const clase = personalizados.clases.find((c) => c.nombre === datos.clase) || personalizados.clases[0];

  // La ficha se rehace con cada cambio: de ahí salen las cifras de la lámina.
  const totales = caracteristicasTotales(datos, raza);
  const ficha = useMemo(() => fichaDelCreador(datos, raza, clase), [datos, raza, clase]);
  const grupos = conjurosPorElegir(datos, raza, clase, totales);
  const porElegir = conjurosQueFaltan(grupos, datos);
  const PASOS = grupos.length ? TODOS : TODOS.filter((p) => p.id !== 'conjuros');
  const ULTIMO = PASOS.length - 1;
  const { puntosVida, claseArmadura } = useMemo(() => recalcularPersonaje({ ...ficha, dado_golpe_personalizado: clase.dadoGolpe }), [ficha, clase]);

  // Cada paso empieza por arriba y con el lector de pantalla en su título.
  const titulo = useRef(null);
  const primera = useRef(true);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!primera.current) titulo.current?.focus({ preventScroll: true });
    primera.current = false;
  }, [paso]);

  const irA = (destino) => {
    const n = typeof destino === 'number' ? destino : PASOS.findIndex((p) => p.id === destino);
    setPaso(n);
    setMasLejos((antes) => Math.max(antes, n));
  };

  const cancelar = async () => {
    const hayAlgo = masLejos > 0 || datos.nombre || datos.avatar;
    if (hayAlgo && !(await confirmar({ titulo: '¿Dejar este personaje?', mensaje: 'Se pierde lo que llevas hecho.', textoConfirmar: 'Dejarlo', textoCancelar: 'Seguir' }))) return;
    alCancelar();
  };

  const crear = async () => {
    if (!datos.nombre.trim()) {
      irA('identidad');
      avisar.aviso('Escríbelo y ya lo puedes crear.', { titulo: 'Le falta el nombre' });
      setTimeout(() => document.getElementById('fj-nombre')?.focus(), 60);
      return;
    }
    setGuardando(true);
    try {
      await alGuardar({ ...ficha, id: crypto.randomUUID() });
    } finally {
      setGuardando(false);
    }
  };

  const mejor = CARACTERISTICAS.reduce((a, b) => (totales[b] > totales[a] ? b : a));
  const elegido = {
    identidad: datos.nombre.trim(),
    raza: datos.subraza || datos.raza,
    clase: datos.clase,
    caracteristicas: `${mejor.toUpperCase()} ${totales[mejor]}`,
    conjuros: porElegir ? `Faltan ${porElegir}` : `${ficha.hechizos.length} elegidos`,
    trasfondo: datos.trasfondo,
    equipo: `${ficha.equipo.length} cosas`,
  };
  const { id, titulo: pregunta, Contenido } = PASOS[paso];

  return (
    <div className="fj">
      <div className="fj-ancho">
        <header className="fj-cabecera">
          <h1>Forja tu leyenda</h1>
          <button type="button" className="pz-btn" onClick={cancelar}>Cancelar</button>
        </header>

        <nav className="fj-pasos" aria-label="Pasos" style={{ '--hecho': Math.min(1, masLejos / ULTIMO), '--pasos': PASOS.length }}>
          <ol>
            {PASOS.map((p, i) => (
              <li key={p.id} className={i <= masLejos ? 'esta-visto' : undefined}>
                <button type="button" aria-current={i === paso ? 'step' : undefined} aria-label={p.etiqueta} onClick={() => irA(i)}>
                  <span className="fj-medalla"><p.Icono aria-hidden="true" /></span>
                  <strong>{p.etiqueta}</strong>
                  {i <= masLejos && elegido[p.id] && <small>{elegido[p.id]}</small>}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="fj-cuerpo">
          <LaminaHeroe
            datos={datos}
            linea={`${datos.subraza || datos.raza}, ${datos.clase.toLowerCase()}`}
            vida={puntosVida.maximo}
            armadura={claseArmadura.valor}
            totales={totales}
            amplia={paso === 0 || paso === ULTIMO}
            onRetrato={(avatar) => cambiar({ avatar })}
          />
          <main key={id} className="fj-paso">
            <h2 ref={titulo} tabIndex={-1}>{pregunta}</h2>
            <Contenido datos={datos} cambiar={cambiar} raza={raza} clase={clase} totales={totales} objetos={ficha.equipo} hechizos={grupos.length ? ficha.hechizos : null} porElegir={porElegir} personalizados={personalizados} campanas={misPartidasJugador} irA={irA} />
          </main>
        </div>
      </div>

      <footer className="fj-pie">
        <div className="fj-ancho">
          <button type="button" className="pz-btn" onClick={() => irA(paso - 1)} disabled={paso === 0} aria-label="Anterior">
            <ChevronLeft aria-hidden="true" /> <span>Anterior</span>
          </button>
          {paso === ULTIMO ? (
            <button type="button" className="pz-btn es-fuerte" onClick={crear} disabled={guardando}>
              <Check aria-hidden="true" /> {guardando ? 'Creando…' : 'Crear personaje'}
            </button>
          ) : (
            <button type="button" className="pz-btn es-fuerte" onClick={() => irA(paso + 1)} aria-label={`Siguiente: ${PASOS[paso + 1].etiqueta}`}>
              <span>Siguiente: {PASOS[paso + 1].etiqueta.toLowerCase()}</span> <ChevronRight aria-hidden="true" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
