import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus } from 'lucide-react';
import { filasDeReglas } from '../../dominio/campanaNueva.js';
import { cuentas } from '../../dominio/historias.js';
import { mundoDePlantilla, plantillasDe, REGLAS_COMUNES } from '../../dominio/plantillas.js';
import { Ventana } from '../comunes/Ventana.jsx';
import '../../estilos/mundo.css';

const PASOS = ['El mundo', 'La campaña y el grupo', 'Las reglas de la casa', 'Repaso'];
const de = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// Qué trae una plantilla, contado.
function contenido(mundo) {
  const { escenas, finales } = cuentas(mundo.historias[0]);
  return [`una historia de ${escenas} escenas con ${de(finales, 'final', 'finales')}`, de(mundo.misiones.length, 'misión', 'misiones'), de(mundo.pnj.length, 'personaje', 'personajes'), de(mundo.facciones.length, 'facción o lugar', 'facciones y lugares')];
}

// Crea una campaña paso a paso. Todo lo que se elige aquí se puede cambiar después.
export function CrearCampana({ sistema, palabra, onCrear, onCerrar }) {
  const plantillas = plantillasDe(sistema);
  const [paso, setPaso] = useState(0);
  const [clave, setClave] = useState(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [jugadores, setJugadores] = useState(4);
  const [nivel, setNivel] = useState(1);
  const [marcadas, setMarcadas] = useState([]);
  const [propias, setPropias] = useState([]);
  const [regla, setRegla] = useState('');
  const [creando, setCreando] = useState(false);
  const plantilla = plantillas.find((p) => p.clave === clave);
  const mundo = useMemo(() => plantilla && mundoDePlantilla(plantilla), [plantilla]);

  // Lo que ya se haya escrito a mano no lo pisa la plantilla.
  const elegir = (nueva) => {
    if (!nombre.trim() || nombre === plantilla?.titulo) setNombre(nueva?.titulo || '');
    if (!descripcion.trim() || descripcion === plantilla?.descripcion) setDescripcion(nueva?.descripcion || '');
    if (nueva) setNivel(nueva.nivel);
    setClave(nueva?.clave || null);
  };
  const apuntarRegla = () => {
    if (!regla.trim()) return;
    setPropias((p) => [...p, regla.trim()]);
    setRegla('');
  };
  const reglas = [...REGLAS_COMUNES.filter((r) => marcadas.includes(r.clave)), ...propias.map((titulo) => ({ titulo, texto: '' }))];

  const crear = async () => {
    setCreando(true);
    const ok = await onCrear({ nombre: nombre.trim(), descripcion: descripcion.trim(), configuracion: { jugadores, nivel }, bitacora: { sesiones: [], combates: [], ...mundo }, filas: filasDeReglas(reglas) });
    if (ok === false) setCreando(false);
  };
  const ultimo = paso === PASOS.length - 1;
  const falta = paso > 0 && !nombre.trim();

  return (
    <Ventana
      titulo="Nueva campaña"
      onCerrar={onCerrar}
      ancho="es-ancha"
      className="mu-asistente"
      pie={
        <div className="mu-pasos">
          <button type="button" className="pz-btn" onClick={() => (paso ? setPaso(paso - 1) : onCerrar())}>
            {paso ? <ArrowLeft aria-hidden="true" /> : null} {paso ? 'Atrás' : 'Cancelar'}
          </button>
          <button type="button" className="pz-btn es-fuerte" disabled={falta || creando} onClick={() => (ultimo ? crear() : setPaso(paso + 1))}>
            {ultimo ? (creando ? 'Creando…' : 'Crear la campaña') : 'Siguiente'} {!ultimo && <ArrowRight aria-hidden="true" />}
          </button>
        </div>
      }
    >
      <p className="mu-en-paso" aria-live="polite">
        Paso {paso + 1} de {PASOS.length}. <b>{PASOS[paso]}</b>
      </p>

      {paso === 0 && (
        <>
          <p className="cp-vacio">Cada plantilla trae una historia con decisiones, misiones, personajes y facciones. Son tuyas: cambia o borra lo que quieras.</p>
          <div className="mu-plantillas" role="radiogroup" aria-label="Plantilla">
            <button type="button" role="radio" aria-checked={!clave} onClick={() => elegir(null)}>
              <b>Empezar de cero</b>
              <small>Una campaña vacía para tu propia historia.</small>
            </button>
            {plantillas.map((p) => (
              <button key={p.clave} type="button" role="radio" aria-checked={p.clave === clave} onClick={() => elegir(p)}>
                <b>{p.nombre}</b>
                <small>{p.lema}.</small>
                {p.origen && <small>{p.origen}.</small>}
              </button>
            ))}
          </div>
          {plantilla && (
            <div className="mu-trae">
              <h3>{plantilla.titulo}</h3>
              <p>{plantilla.descripcion}</p>
              <p className="mu-pista">Trae {contenido(mundo).join(', ')}.</p>
            </div>
          )}
        </>
      )}

      {paso === 1 && (
        <>
          <label className="mu-campo">
            <span className="mu-rotulo">Nombre de la campaña</span>
            <input className="pz-campo" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} />
          </label>
          <label className="mu-campo">
            <span className="mu-rotulo">Qué leen tus jugadores al entrar</span>
            <textarea className="pz-campo crece" rows={4} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={5000} />
          </label>
          <div className="mu-dos">
            <label className="mu-campo">
              <span className="mu-rotulo">Cuántos jugadores</span>
              <select className="pz-campo" value={jugadores} onChange={(e) => setJugadores(Number(e.target.value))}>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label className="mu-campo">
              <span className="mu-rotulo">Nivel con el que empiezan</span>
              <select className="pz-campo" value={nivel} onChange={(e) => setNivel(Number(e.target.value))}>
                {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="mu-pista">Sirve para ajustar los combates y las recompensas hasta que entren los personajes. No limita a nadie.</p>
        </>
      )}

      {paso === 2 && (
        <>
          <p className="cp-vacio">Las que marques salen en «Normas de la casa», donde las leen tus jugadores.</p>
          <div className="mu-reglas">
            {REGLAS_COMUNES.map((r) => (
              <label key={r.clave}>
                <input type="checkbox" checked={marcadas.includes(r.clave)} onChange={(e) => setMarcadas((m) => (e.target.checked ? [...m, r.clave] : m.filter((c) => c !== r.clave)))} />
                <span>
                  <b>{r.titulo}</b>
                  <small>{r.texto}</small>
                </span>
              </label>
            ))}
            {propias.map((titulo, i) => (
              <label key={i}>
                <input type="checkbox" checked onChange={() => setPropias((p) => p.filter((_, j) => j !== i))} />
                <span>
                  <b>{titulo}</b>
                </span>
              </label>
            ))}
          </div>
          <form
            className="cp-linea"
            onSubmit={(e) => {
              e.preventDefault();
              apuntarRegla();
            }}
          >
            <input className="pz-campo" value={regla} onChange={(e) => setRegla(e.target.value)} maxLength={160} placeholder="Escribe una tuya" aria-label="Regla propia" />
            <button type="submit" className="pz-btn" disabled={!regla.trim()}>
              <Plus aria-hidden="true" /> Añadir
            </button>
          </form>
        </>
      )}

      {paso === 3 && (
        <dl className="mu-repaso">
          <div>
            <dt>Campaña</dt>
            <dd>
              <b>{nombre}</b>
              {descripcion && <p>{descripcion}</p>}
            </dd>
          </div>
          <div>
            <dt>Mundo</dt>
            <dd>{plantilla ? `${plantilla.nombre}: ${contenido(mundo).join(', ')}.` : 'De cero.'}</dd>
          </div>
          <div>
            <dt>Grupo</dt>
            <dd>
              {de(jugadores, palabra, palabra === 'hechicero' ? 'hechiceros' : 'personajes')} de nivel {nivel}
            </dd>
          </div>
          <div>
            <dt>Reglas de la casa</dt>
            <dd>
              {reglas.length ? (
                <ul>
                  {reglas.map((r, i) => (
                    <li key={i}>
                      <Check aria-hidden="true" /> {r.titulo}
                    </li>
                  ))}
                </ul>
              ) : (
                'Ninguna por ahora.'
              )}
            </dd>
          </div>
        </dl>
      )}
    </Ventana>
  );
}
