import { useRef, useState } from 'react';
import { Database, Dices, Eye, LogOut, Swords, UserRound } from 'lucide-react';
import { supabase } from '../../supabaseClient.js';
import { useAjustes } from '../../contexto/ContextoAjustes.jsx';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { useDados } from '../../contexto/ContextoDados.jsx';
import { entradaDnd, ESCENAS_DND } from '../../escenasDnd/preferencia.js';
import { entradaJujutsu, ESCENAS } from '../../jujutsu/escenas/preferencia.js';
import { entradaTierraMedia, ESCENAS as ESCENAS_TM } from '../../tierramedia/escenas/preferencia.js';
import { MisImagenes } from '../comunes/MisImagenes.jsx';
import { clavePropia, MIAS } from '../../dominio/imagenesEntrada.js';
import { medidaDeEstaPantalla, textoMedida } from '../../dominio/medidasImagen.js';
import { Ventana } from '../comunes/Ventana.jsx';
import { ElegirColor } from '../ficha/ElegirColor.jsx';

const APARTADOS = [
  { clave: 'aspecto', etiqueta: 'Aspecto', Icono: Eye },
  { clave: 'dados', etiqueta: 'Dados', Icono: Dices },
  { clave: 'partida', etiqueta: 'En la partida', Icono: Swords },
  { clave: 'cuenta', etiqueta: 'Tu cuenta', Icono: UserRound },
  { clave: 'datos', etiqueta: 'Tus datos', Icono: Database },
];

// Fila con un interruptor. Toda ella se puede pulsar.
function Interruptor({ titulo, texto, valor, onCambiar, disabled }) {
  return (
    <label className={`aj-fila ${disabled ? 'esta-apagada' : ''}`}>
      <span>
        <b>{titulo}</b>
        {texto && <small>{texto}</small>}
      </span>
      <input type="checkbox" role="switch" className="aj-interruptor" checked={valor} disabled={disabled} onChange={(e) => onCambiar(e.target.checked)} />
    </label>
  );
}

function Opciones({ titulo, texto, valor, opciones, onCambiar }) {
  return (
    <div className="aj-fila es-ancha" role="radiogroup" aria-label={titulo}>
      <span>
        <b>{titulo}</b>
        {texto && <small>{texto}</small>}
      </span>
      <div className="aj-opciones">
        {opciones.map(([clave, etiqueta]) => (
          <button key={clave} type="button" role="radio" aria-checked={valor === clave} onClick={() => onCambiar(clave)}>
            {etiqueta}
          </button>
        ))}
      </div>
    </div>
  );
}

function Lista({ titulo, valor, opciones, onCambiar, disabled }) {
  return (
    <label className={`aj-fila es-lista ${disabled ? 'esta-apagada' : ''}`}>
      <span>
        <b>{titulo}</b>
      </span>
      <select className="pz-campo" value={valor} disabled={disabled} onChange={(e) => onCambiar(e.target.value)}>
        {opciones.map(([clave, etiqueta]) => (
          <option key={clave} value={clave}>
            {etiqueta}
          </option>
        ))}
      </select>
    </label>
  );
}

// La entrada de un modo: si se ve, con qué escena y la imagen propia.
function AjustesEntrada({ modo, preferencia, escenas, visibles, animadas }) {
  const { elegida, propias, entrada } = preferencia.usePreferencia();
  const mias = propias.map((p, i) => [clavePropia(p.id), propias.length > 1 ? `Tu imagen ${i + 1}` : 'Tu imagen']);
  const opciones = [['azar', 'Una distinta cada vez'], ...escenas.map((e) => [e.clave, e.nombre]), ...mias, ...(mias.length ? [[MIAS, 'Una de mis imágenes cada vez']] : [])];
  return (
    <>
      <Interruptor titulo={`Pantalla de entrada de ${modo}`} valor={entrada} onCambiar={preferencia.guardarEntrada} disabled={!visibles || !animadas} />
      <Lista titulo={`Escena de ${modo}`} valor={elegida} onCambiar={preferencia.guardarEscena} opciones={opciones} disabled={!visibles} />
      {visibles && <MisImagenes preferencia={preferencia} titulo={`Tus imágenes de ${modo}`} />}
    </>
  );
}

export default function Ajustes({ onCerrar, session, nombreUsuario, personajes, campanas, onDescargarTodo, onRecuperarTodo, onCerrarSesion, onSalirModoLocal }) {
  const { ajustes, cambiar, restablecer } = useAjustes();
  const { avisar, confirmar } = useAvisos();
  const { enMesa, limpiarHistorial } = useDados();
  const [apartado, setApartado] = useState('aspecto');
  const [nombre, setNombre] = useState(nombreUsuario || '');
  const [guardando, setGuardando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const archivo = useRef(null);
  const poner = (clave) => (valor) => cambiar(clave, valor);

  // El nombre está en dos sitios: el perfil (lo que ve la mesa) y la cuenta (lo
  // que se ve arriba). Se cambian los dos.
  const guardarNombre = async (e) => {
    e.preventDefault();
    const limpio = nombre.trim().slice(0, 40);
    if (!limpio) return;
    setGuardando(true);
    const { error } = await supabase.from('perfiles').update({ nombre_visible: limpio }).eq('id', session.user.id);
    const { error: fallo } = error ? {} : await supabase.auth.updateUser({ data: { display_name: limpio } });
    setGuardando(false);
    if (error || fallo) avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'El nombre no se ha cambiado' });
    else avisar.exito(`A partir de ahora apareces como ${limpio}.`);
  };

  const cerrarSesion = () => {
    onCerrar();
    onCerrarSesion();
  };

  return (
    <Ventana titulo="Ajustes" onCerrar={onCerrar} ancho="es-ancha" className="ajustes">
      <nav className="aj-apartados" aria-label="Apartados">
        {APARTADOS.map(({ clave, etiqueta, Icono }) => (
          <button key={clave} type="button" aria-current={apartado === clave ? 'page' : undefined} onClick={() => setApartado(clave)}>
            <Icono aria-hidden="true" /> {etiqueta}
          </button>
        ))}
      </nav>

      <div className="aj-panel" key={apartado}>
        {apartado === 'aspecto' && (
          <>
            <Interruptor titulo="Ilustraciones" texto="Los personajes y las escenas de fondo. Sin ellas la web también carga antes." valor={ajustes.ilustraciones} onCambiar={poner('ilustraciones')} />
            <Interruptor titulo="Fotos de los personajes" texto="Si las quitas, cada ficha enseña el dibujo de su clase. Las fotos no se borran." valor={ajustes.retratos} onCambiar={poner('retratos')} />
            <Interruptor titulo="Animaciones" texto="Apágalas si te marean o si el móvil va lento." valor={ajustes.animaciones} onCambiar={poner('animaciones')} />
            <div className="aj-fila es-ancha">
              <span>
                <b>Color de la web</b>
                <small>En todos los modos. Cada ficha puede tener además el suyo, en sus «Opciones».</small>
              </span>
              <ElegirColor valor={ajustes.acento} onCambiar={poner('acento')} propio={['propio', 'El de siempre']} etiqueta="Color de la web" />
            </div>
            <Opciones titulo="Tamaño de la letra" valor={ajustes.letra} onCambiar={poner('letra')} opciones={[['normal', 'Normal'], ['grande', 'Grande'], ['enorme', 'Muy grande']]} />
            <Interruptor titulo="Letra sencilla" texto="Cambia los títulos decorados por una letra más fácil de leer." valor={ajustes.letraSencilla} onCambiar={poner('letraSencilla')} />
            <Interruptor titulo="Más contraste" texto="Textos más claros y bordes más marcados." valor={ajustes.contraste} onCambiar={poner('contraste')} />
            <h3>Al abrir la web</h3>
            <p className="im-nota">Si pones una imagen tuya, la ideal para esta pantalla mide {textoMedida(medidaDeEstaPantalla().medida)}. Lo importante, en la mitad de arriba.</p>
            <Opciones titulo="Modo" valor={ajustes.modoInicial} onCambiar={poner('modoInicial')} opciones={[['ultimo', 'El último que usé'], ['dnd', 'D&D'], ['jujutsu', 'Jujutsu'], ['tierramedia', 'Tierra Media']]} />
            <AjustesEntrada modo="D&D" preferencia={entradaDnd} escenas={ESCENAS_DND} visibles={ajustes.ilustraciones} animadas={ajustes.animaciones} />
            <AjustesEntrada modo="Jujutsu" preferencia={entradaJujutsu} escenas={ESCENAS} visibles={ajustes.ilustraciones} animadas={ajustes.animaciones} />
            <AjustesEntrada modo="Tierra Media" preferencia={entradaTierraMedia} escenas={ESCENAS_TM} visibles={ajustes.ilustraciones} animadas={ajustes.animaciones} />
          </>
        )}

        {apartado === 'dados' && (
          <>
            <Opciones titulo="Botón de los dados" valor={ajustes.botonDados} onCambiar={poner('botonDados')} opciones={[['derecha', 'Derecha'], ['izquierda', 'Izquierda'], ['oculto', 'Oculto']]} />
            <Interruptor titulo="Dados en 3D" texto="La opción «Lanzar con la mano» de la bandeja." valor={ajustes.dados3D} onCambiar={poner('dados3D')} />
            <Opciones titulo="Cuánto dura el resultado en pantalla" valor={ajustes.resultado} onCambiar={poner('resultado')} opciones={[['corto', 'Poco'], ['normal', 'Normal'], ['fijo', 'Hasta cerrarlo']]} />
            <Interruptor titulo="Tirar en secreto" texto="El resto de la mesa no ve tus tiradas." valor={enMesa.secretas} onCambiar={enMesa.cambiarSecretas} />
            <Interruptor titulo="Ver las tiradas de los demás" valor={ajustes.tiradasAjenas} onCambiar={poner('tiradasAjenas')} />
          </>
        )}

        {apartado === 'partida' && (
          <>
            <Interruptor titulo="Avisarme cuando sea mi turno" texto="Funciona si quien dirige comparte la iniciativa." valor={ajustes.avisosTurno} onCambiar={poner('avisosTurno')} />
            <Interruptor titulo="Avisarme de los mensajes" texto="Lo que se escribe en la charla de tu campaña sale también como aviso." valor={ajustes.avisosCharla} onCambiar={poner('avisosCharla')} />
            <Interruptor titulo="Contar los turnos de mi ficha" texto="Lo que dura unos turnos baja solo cuando te toca en la iniciativa compartida." valor={ajustes.turnosSolos} onCambiar={poner('turnosSolos')} />
            <Interruptor titulo="Vibrar" texto="En el móvil, al llegar tu turno." valor={ajustes.vibracion} onCambiar={poner('vibracion')} />
            <Interruptor titulo="Que no se apague la pantalla" texto="Mientras tengas la web abierta. Gasta más batería." valor={ajustes.pantallaEncendida} onCambiar={poner('pantallaEncendida')} />
          </>
        )}

        {apartado === 'cuenta' &&
          (session ? (
            <>
              <form className="aj-fila es-ancha" onSubmit={guardarNombre}>
                <span>
                  <b>Tu nombre</b>
                  <small>Así te ven en las campañas. No cambia el usuario con el que entras.</small>
                </span>
                <div className="aj-nombre">
                  <input className="pz-campo" value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} aria-label="Tu nombre" />
                  <button type="submit" className="pz-btn es-fuerte" disabled={guardando || !nombre.trim() || nombre.trim() === nombreUsuario}>
                    {guardando ? 'Guardando…' : 'Guardar'}
                  </button>
                </div>
              </form>
              <button type="button" className="pz-btn" onClick={cerrarSesion}>
                <LogOut aria-hidden="true" /> Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <p className="aj-nota">Estás en modo local: todo se guarda solo en este navegador. Con una cuenta puedes entrar desde cualquier dispositivo y unirte a campañas.</p>
              <button
                type="button"
                className="pz-btn es-fuerte"
                onClick={() => {
                  onCerrar();
                  onSalirModoLocal();
                }}
              >
                Iniciar sesión
              </button>
            </>
          ))}

        {apartado === 'datos' && (
          <>
            <div className="aj-accion">
              <span>
                <b>Copia de seguridad</b>
                <small>
                  Un archivo con todo lo tuyo, de los tres modos: {personajes.length === 1 ? '1 ficha' : `${personajes.length} fichas`} y {campanas.length === 1 ? '1 campaña que diriges' : `${campanas.length} campañas que diriges`}, con sus historias y sus notas. Los sonidos que añadas al ambiente no van dentro: guarda sus archivos.
                </small>
              </span>
              <button
                type="button"
                className="pz-btn"
                disabled={ocupado || (!personajes.length && !campanas.length)}
                onClick={async () => {
                  setOcupado(true);
                  await onDescargarTodo();
                  setOcupado(false);
                }}
              >
                {ocupado ? 'Preparando…' : 'Descargar'}
              </button>
            </div>
            <div className="aj-accion">
              <span>
                <b>Recuperar una copia</b>
                <small>Añade lo que haya en el archivo. No borra ni cambia lo que ya tienes.</small>
              </span>
              <button type="button" className="pz-btn" onClick={() => archivo.current.click()}>
                Elegir el archivo
              </button>
              <input
                ref={archivo}
                type="file"
                accept="application/json,.json"
                className="hidden"
                aria-label="Archivo de la copia de seguridad"
                onChange={(e) => {
                  const [elegido] = e.target.files;
                  e.target.value = '';
                  if (elegido) onRecuperarTodo(elegido);
                }}
              />
            </div>
            <div className="aj-accion">
              <span>
                <b>Historial de dados</b>
                <small>Solo el de este modo y en este navegador.</small>
              </span>
              <button
                type="button"
                className="pz-btn"
                onClick={async () => {
                  if (await confirmar({ titulo: '¿Vaciar el historial de dados?', mensaje: 'No se puede deshacer.', textoConfirmar: 'Vaciar' })) limpiarHistorial();
                }}
              >
                Vaciar
              </button>
            </div>
            <div className="aj-accion">
              <span>
                <b>Ajustes</b>
                <small>Vuelve a dejarlos como al principio. Tus fichas y campañas no se tocan.</small>
              </span>
              <button
                type="button"
                className="pz-btn"
                onClick={async () => {
                  if (await confirmar({ titulo: '¿Restablecer los ajustes?', mensaje: 'Todo vuelve a su valor inicial en este navegador.', textoConfirmar: 'Restablecer', peligro: false })) restablecer();
                }}
              >
                Restablecer
              </button>
            </div>
          </>
        )}
      </div>
    </Ventana>
  );
}
