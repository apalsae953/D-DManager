import { Flame, Snowflake } from 'lucide-react';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { CANCIONES, PATRONOS, PATRONO_POR_CLAVE, RECUPERACION_FASE, TAREAS_COMUNIDAD } from '../../../datos/tierramedia/aventura.js';
import { DE_PATRONO } from '../../../datos/tierramedia/mundo.js';
import { obtenerVocacion } from '../../../datos/tierramedia/vocaciones.js';
import { comunidadDe, gratisPara, pxDeYule } from '../../motor/aventura.js';
import { Pieza3D } from '../../../piezas3d/Pieza3D.jsx';
import { Campo, Chip, Contador, Desplegable, enLista, Original, Placa, Velas } from '../ui.jsx';

// Quién es, dónde se le encuentra, qué pide y qué da.
export function DetallePatrono({ patrono }) {
  const de = DE_PATRONO[patrono.clave];
  return (
    <div className="mt-2 grid gap-2">
      <p className="tm-fila"><Chip>{de.oficio}</Chip>{de.rasgos.map((r) => <Chip key={r}>{r}</Chip>)}</p>
      <p><b>Dónde está.</b> {de.donde}</p>
      <p><b>Qué busca.</b> {patrono.busca}</p>
      <p><b>Qué pide.</b> {de.pide}</p>
      <p><b>Qué da.</b> {patrono.ventaja} <Original>{de.ventajaNombre}, p. {de.pagina}</Original></p>
    </div>
  );
}

// La reserva común y el invierno en el refugio. `cambiar` falta cuando lo mira un jugador.
export function FaseComunidad({ compania, heroes, cambiar }) {
  const { confirmar, avisar } = useAvisos();
  const cuenta = comunidadDe(compania, heroes);
  const patrono = PATRONO_POR_CLAVE[compania.patrono];
  const yule = (compania.fase || 1) % 3 === 0; // más o menos una de cada tres es la del invierno

  const nuevaFase = async () => {
    const seguro = await confirmar({ titulo: '¿Terminar la fase de Comunidad?', mensaje: 'La Comunidad vuelve entera y empieza otra fase de aventuras. Lo prestado hasta la próxima fase se acaba.', textoConfirmar: 'Volver al camino' });
    if (seguro && (await cambiar({ fase: (Number(compania.fase) || 1) + 1, extra: 0 }))) avisar.exito('Todos tienen la Comunidad entera otra vez.', { titulo: 'De nuevo en camino' });
  };

  return (
    <div className="tm-dos">
      <div className="tm-pila">
        <Placa titulo={compania.nombre || 'La Comunidad'}>
          <Pieza3D escena="hoguera" orden={{ que: 'fuerza', datos: { cuanto: cuenta.maximo > 0 ? cuenta.quedan / cuenta.maximo : 1 }, vez: `${cuenta.quedan}/${cuenta.maximo}` }} />
          {cuenta.maximo > 0 ? <Velas maximo={cuenta.maximo} quedan={cuenta.quedan} /> : <p className="tm-nota">Se enciende una vela por cada héroe de la campaña.</p>}
          <p className="mt-2">Quedan <b>{cuenta.quedan}</b> de {cuenta.maximo}. {cuenta.desglose.length > 0 && <span className="tm-nota">{cuenta.desglose.map(([n, v]) => `${n} ${v}`).join(', ')}.</span>}</p>
          <p className="tm-nota mt-1">Cada jugador la gasta desde su ficha, antes de tirar, para tener ventaja.</p>
          {cambiar && (
            <>
              <div className="tm-campos mt-4">
                <Campo etiqueta="Nombre de la compañía">
                  <input className="pz-campo" defaultValue={compania.nombre} key={compania.nombre} maxLength={80} placeholder="Los del Vado Viejo" onBlur={(e) => e.target.value !== compania.nombre && cambiar({ nombre: e.target.value.trim() })} />
                </Campo>
                <Campo etiqueta="Refugio" ayuda="Solo aquí se hace un descanso largo.">
                  <input className="pz-campo" defaultValue={compania.refugio} key={compania.refugio} maxLength={80} onBlur={(e) => e.target.value !== compania.refugio && cambiar({ refugio: e.target.value.trim() })} />
                </Campo>
              </div>
              <div className="tm-fila mt-4">
                <span className="tm-rotulo">Puntos de más o de menos</span>
                <Contador etiqueta="Puntos de más" valor={Number(compania.extra) || 0} minimo={-10} maximo={10} onCambiar={(extra) => cambiar({ extra })} />
              </div>
              <div className="tm-acciones mt-4"><button type="button" className="pz-btn es-fuerte" onClick={nuevaFase}><Flame aria-hidden="true" /> Terminar la fase y volver al camino</button></div>
            </>
          )}
          {!cambiar && compania.refugio && <p className="mt-2">Vuestro refugio: <b>{compania.refugio}</b></p>}
        </Placa>
        <Placa titulo="El patrono">
          {cambiar && (
            <select className="pz-campo" value={compania.patrono || ''} onChange={(e) => cambiar({ patrono: e.target.value })} aria-label="Patrono">
              <option value="">Sin patrono</option>
              {PATRONOS.map((p) => <option key={p.clave} value={p.clave}>{p.etiqueta}</option>)}
            </select>
          )}
          {patrono ? (
            <div className="mt-3">
              <h3 className="text-xl">{patrono.etiqueta}</h3>
              <Original>{patrono.nombre}</Original>
              <DetallePatrono patrono={patrono} />
              <p className="tm-fila mt-2">{patrono.comunidad > 0 && <Chip tono="oro">+{patrono.comunidad} de Comunidad</Chip>}{patrono.vocaciones.map((v) => <Chip key={v}>{obtenerVocacion(v)?.etiqueta}</Chip>)}</p>
            </div>
          ) : <p className="tm-nota mt-2">Alguien con nombre que os abra puertas. Suma Comunidad y da una ventaja propia.</p>}
        </Placa>
      </div>

      <Placa titulo="Qué hacer en el refugio" acciones={<Chip tono={yule ? 'luna' : ''} Icono={yule ? Snowflake : undefined}>Fase {compania.fase || 1}{yule && ', toca Yule'}</Chip>}>
        <p className="tm-nota">{yule ? 'En Yule, cada jugador elige una tarea.' : 'La compañía elige una sola tarea entre todos.'} Además, una más de las que os salgan gratis. Las marcadas como Yule, solo en la fase del final del año.</p>
        <div className="mt-2">
          {TAREAS_COMUNIDAD.map((t) => {
            const gratis = gratisPara(t.clave, heroes).map((h) => h.nombre);
            return (
              <Desplegable key={t.clave} titulo={t.etiqueta} original={t.nombre} extra={<span className="tm-fila">{t.yule && <Chip tono="luna">Yule</Chip>}{gratis.length > 0 && <Chip tono="musgo">Gratis</Chip>}</span>}>
                <p>{t.texto}</p>
                {t.gratis && <p className="tm-nota">Sale gratis con {t.gratis} en la compañía. {gratis.length > 0 && <b>En vuestra compañía: {enLista(gratis)}.</b>}</p>}
                {t.clave === 'cancion' && <ul className="tm-nota grid gap-1">{CANCIONES.map((c) => <li key={c.clave}><b>{c.etiqueta}.</b> {c.texto}</li>)}</ul>}
              </Desplegable>
            );
          })}
        </div>
        <h3 className="mt-5 text-xl">Sombra que se va al descansar</h3>
        <ul className="tm-nota mt-1 grid gap-1">{RECUPERACION_FASE.map(([n, texto]) => <li key={n}><b>{n}</b>: {texto}</li>)}</ul>
        {heroes.length > 0 && (
          <>
            <h3 className="mt-5 text-xl">En Yule, quien no cure cicatrices</h3>
            <ul className="tm-nota mt-1 grid gap-1">{heroes.map((h) => <li key={h.id}><b>{h.nombre}</b> gana {pxDeYule(h).toLocaleString('es-ES')} PX</li>)}</ul>
          </>
        )}
      </Placa>
    </div>
  );
}
