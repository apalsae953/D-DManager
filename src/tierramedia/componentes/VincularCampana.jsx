import { useState } from 'react';
import { Check, LogOut, Unlink } from 'lucide-react';
import { Ventana } from '../../components/comunes/Ventana.jsx';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { Campo, Chip } from './ui.jsx';

// En qué campaña juega un héroe.
export function VincularCampana({ heroe, campanas, session, onCerrar, onVincular, onSacar, onUnirse, onSalir }) {
  const { confirmar } = useAvisos();
  const [codigo, setCodigo] = useState('');
  const hecho = (hacer) => (...datos) => {
    hacer(...datos);
    onCerrar();
  };
  const salir = async (campana) => {
    if (await confirmar({ titulo: `¿Abandonar «${campana.nombre}»?`, mensaje: 'Tus héroes dejarán de estar en la campaña.', textoConfirmar: 'Abandonar' })) onSalir(campana.id);
  };
  return (
    <Ventana titulo={`La campaña de ${heroe.nombre || 'este héroe'}`} onCerrar={onCerrar}>
      <div className="tm-pila">
        {campanas.length > 0 ? (
          <div>
            {campanas.map((campana) => {
              const suya = heroe.partida_id === campana.id;
              const dirige = session?.user?.id && campana.master_id === session.user.id;
              return (
                <div key={campana.id} className="tm-objeto">
                  <span className="min-w-0">
                    <b>{campana.nombre}</b>{' '}
                    {dirige && <Chip tono="oro">La diriges</Chip>} {suya && <Chip tono="musgo" Icono={Check}>Juega aquí</Chip>}
                  </span>
                  <span className="tm-acciones">
                    {suya ? <button type="button" className="pz-btn" onClick={() => hecho(onSacar)(heroe.id)}><Unlink aria-hidden="true" /> Sacarlo</button> : <button type="button" className="pz-btn" onClick={() => hecho(onVincular)(heroe.id, campana.id)}>Jugar aquí</button>}
                    {!dirige && session && <button type="button" className="pz-btn" aria-label={`Abandonar la campaña ${campana.nombre}`} title="Abandonar" onClick={() => salir(campana)}><LogOut aria-hidden="true" /></button>}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="tm-nota">Aún no estás en ninguna campaña de Tierra Media.</p>
        )}
        <form onSubmit={(e) => { e.preventDefault(); if (codigo.trim()) hecho(onUnirse)(heroe.id, codigo.trim()); }} className="flex items-end gap-2">
          <Campo etiqueta="Entrar con un código" ayuda="Seis letras o números que te da quien dirige." className="flex-1">
            <input className="pz-campo uppercase tracking-[0.3em]" value={codigo} maxLength={6} onChange={(e) => setCodigo(e.target.value.toUpperCase())} placeholder="8A4F2C" />
          </Campo>
          <button type="submit" className="pz-btn es-fuerte mb-6" disabled={!codigo.trim()}>Entrar</button>
        </form>
      </div>
    </Ventana>
  );
}
