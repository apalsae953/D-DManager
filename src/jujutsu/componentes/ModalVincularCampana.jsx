import { useState } from 'react';
import { Shield, Key, Unlink, Check, LogOut } from 'lucide-react';
import { ModalJujutsu, Chip } from './ui.jsx';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';

// Vinculación de un hechicero a una campaña. La infraestructura de campañas es
// común a los dos sistemas (misma tabla y mismos callbacks); lo que cambia aquí
// es únicamente la presentación, para que Jujutsu Mode no muestre la interfaz
// de D&D ni su terminología.
export function ModalVincularCampana({ hechicero, campanas = [], session, onCerrar, onVincular, onUnirse, onSalir }) {
  const { confirmar } = useAvisos();
  const [codigo, setCodigo] = useState('');

  if (!hechicero) return null;

  const campanaActual = campanas.find((c) => c.id === hechicero.partida_id);

  return (
    <ModalJujutsu
      abierto
      alCerrar={onCerrar}
      titulo="Asignar a una campaña"
      kanji="任務"
      ancho="max-w-lg"
    >
      <p className="text-sm text-[color:var(--jj-tinta-media)]">
        Gestiona la campaña de{' '}
        <span className="font-bold text-[color:var(--jj-tinta)]">{hechicero.nombre || 'este hechicero'}</span>.
      </p>

      {campanaActual && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded border border-inversa-500/35 bg-inversa-500/[0.08] px-3 py-2.5">
          <div className="min-w-0">
            <span className="jj-etiqueta block">Asignado actualmente a</span>
            <span className="mt-0.5 block texto-entero font-mincho text-sm font-bold text-inversa-300">
              {campanaActual.nombre}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onVincular(hechicero.id, null);
              onCerrar();
            }}
            className="jj-btn shrink-0 px-2 py-1 text-xs hover:border-maldicion-500/50 hover:text-maldicion-300"
          >
            <Unlink className="h-3 w-3" /> Desvincular
          </button>
        </div>
      )}

      {campanas.length > 0 && (
        <section className="mt-5">
          <h4 className="jj-etiqueta mb-2 flex items-center gap-1.5">
            <Shield className="h-3 w-3" /> Mis campañas
          </h4>
          <div className="space-y-2">
            {campanas.map((campana) => {
              const vinculada = hechicero.partida_id === campana.id;
              const esPropia = session?.user?.id && campana.master_id === session.user.id;
              return (
                <div key={campana.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onVincular(hechicero.id, campana.id);
                      onCerrar();
                    }}
                    className={`flex flex-1 items-center justify-between gap-2 rounded border px-3 py-2.5 text-left transition-all ${
                      vinculada
                        ? 'border-inversa-500/45 bg-inversa-500/[0.08]'
                        : 'border-white/[0.07] hover:border-maldito-500/45 hover:bg-maldito-500/[0.07]'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block texto-entero font-gotica text-sm font-bold">{campana.nombre}</span>
                      {esPropia && (
                        <span className="mt-0.5 block text-[10px] uppercase tracking-widest text-sello-400">
                          Diriges esta campaña
                        </span>
                      )}
                    </span>
                    {vinculada && (
                      <Chip tono="inversa">
                        <Check className="h-2.5 w-2.5" /> Asignado
                      </Chip>
                    )}
                  </button>

                  {onSalir && !esPropia && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (await confirmar({
                          titulo: `¿Abandonar «${campana.nombre}»?`,
                          mensaje: 'Tus hechiceros se desvincularán de la campaña.',
                          textoConfirmar: 'Abandonar',
                        })) {
                          onSalir(campana.id);
                        }
                      }}
                      aria-label={`Abandonar la campaña ${campana.nombre}`}
                      className="shrink-0 rounded border border-white/[0.07] p-2.5 text-[color:var(--jj-tinta-tenue)] transition-colors hover:border-maldicion-500/45 hover:text-maldicion-400"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="mt-5">
        <h4 className="jj-etiqueta mb-2 flex items-center gap-1.5">
          <Key className="h-3 w-3" /> Código de invitación
        </h4>
        <div className="flex gap-2">
          <input
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            placeholder="8A4F2C"
            maxLength={6}
            aria-label="Código de invitación"
            className="jj-input text-center font-mono text-sm font-bold uppercase tracking-[0.4em]"
          />
          <button
            type="button"
            disabled={!codigo.trim()}
            onClick={() => {
              onUnirse(hechicero.id, codigo.trim());
              onCerrar();
            }}
            className="jj-btn-primario shrink-0"
          >
            Unirse
          </button>
        </div>
        <p className="mt-1.5 text-[11px] text-[color:var(--jj-tinta-tenue)]">
          Pide al director de la campaña su código para incorporarte.
        </p>
      </section>
    </ModalJujutsu>
  );
}
