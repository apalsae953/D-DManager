import { useState } from 'react';
import { ArrowLeft, Backpack, BookOpenText, Check, Loader2, Moon, ScrollText, Shield, TrendingUp } from 'lucide-react';
import { Pestanas } from '../../components/comunes/Pestanas.jsx';
import { VentanaRetrato } from '../../components/comunes/VentanaRetrato.jsx';
import { EfectoVida } from '../../components/ficha/EfectoVida.jsx';
import { FondoFicha } from '../../components/ficha/FondoFicha.jsx';
import { OpcionesFicha } from '../../components/ficha/OpcionesFicha.jsx';
import { atributosDe } from '../../dominio/aspecto.js';
import { useFichaAlDia } from '../../hooks/useFichaAlDia.js';
import { useGuardadoAutomatico } from '../../hooks/useGuardadoAutomatico.js';
import { useComunidad } from '../hooks/useComunidad.js';
import { useFichaHeroe } from '../hooks/useFichaHeroe.js';
import { repasoDe } from '../motor/heroe.js';
import { ESTADOS_SOMBRA } from '../../datos/tierramedia/aventura.js';
import { Chip, Retrato } from './ui.jsx';
import { PanelEquipo } from './paneles/PanelEquipo.jsx';
import { PanelHeroe } from './paneles/PanelHeroe.jsx';
import { PanelHistoria } from './paneles/PanelHistoria.jsx';
import { PanelProgreso } from './paneles/PanelProgreso.jsx';
import { PanelRasgos } from './paneles/PanelRasgos.jsx';
import { PanelSombra } from './paneles/PanelSombra.jsx';
import '../../estilos/ficha.css';

const PESTANAS = [
  { clave: 'heroe', etiqueta: 'En juego', Icono: Shield, Panel: PanelHeroe },
  { clave: 'rasgos', etiqueta: 'Rasgos', Icono: ScrollText, Panel: PanelRasgos },
  { clave: 'equipo', etiqueta: 'Equipo', Icono: Backpack, Panel: PanelEquipo },
  { clave: 'sombra', etiqueta: 'Sombra', Icono: Moon, Panel: PanelSombra },
  { clave: 'progreso', etiqueta: 'Nivel', Icono: TrendingUp, Panel: PanelProgreso },
  { clave: 'historia', etiqueta: 'Historia', Icono: BookOpenText, Panel: PanelHistoria },
];

// La ficha viva de un héroe. `mesa` ({ compania, heroes }) le da la Comunidad de su
// compañía; con `soloLectura` la mira quien dirige.
export function FichaHeroe({ heroeInicial, onGuardar, onVolver, onDuplicar, mesa = null, soloLectura = false }) {
  const ficha = useFichaHeroe(heroeInicial);
  const { heroe, setHeroe, derivado, actualizarCampo, cambiar } = ficha;
  const [pestana, setPestana] = useState('heroe');
  const [retratoAbierto, setRetratoAbierto] = useState(false);
  const estadoGuardado = useGuardadoAutomatico(heroe, onGuardar, { espera: 600, activo: !soloLectura, base: heroeInicial });
  useFichaAlDia(heroeInicial, setHeroe, { soloLectura, estadoGuardado });
  const comunidad = useComunidad(ficha, mesa);
  const { Panel } = PESTANAS.find((p) => p.clave === pestana);
  const porElegir = soloLectura ? 0 : repasoDe(heroe).filter((a) => a.falta).length;
  const { sombra } = derivado;

  return (
    <>
      <FondoFicha ficha={heroe} />
      <EfectoVida valor={derivado.puntosVida.actual} maximo={derivado.puntosVida.maximo} de={heroe.id} />
      <div className="ff-sobre tm-pagina" {...atributosDe(heroe)}>
        <header className="tm-ficha-cabeza">
          <div className="tm-fila es-ancha">
            {onVolver ? <button type="button" className="pz-btn" onClick={onVolver}><ArrowLeft aria-hidden="true" /> Volver</button> : <span />}
            <span className="tm-fila">
              {!soloLectura && (
                <span className="tm-nota inline-flex items-center gap-1" role="status">
                  {estadoGuardado === 'guardando' ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Guardando</> : <><Check className="h-4 w-4" aria-hidden="true" /> Guardado</>}
                </span>
              )}
              <OpcionesFicha ficha={heroe} historial={heroeInicial?.historial} onCambiar={soloLectura ? null : (aspecto) => actualizarCampo('aspecto', aspecto)} onDuplicar={soloLectura ? null : onDuplicar} />
            </span>
          </div>
          <div className="tm-ficha-quien">
            <button type="button" onClick={() => setRetratoAbierto(true)} className="con-marco shrink-0 rounded-full" aria-label="Ver o cambiar el retrato">
              <Retrato de={heroe} grande />
            </button>
            <div>
              {soloLectura ? (
                <h1>{heroe.nombre || 'Sin nombre'}</h1>
              ) : (
                <div className="titulo-editable" data-valor={heroe.nombre || 'Sin nombre'}>
                  <textarea rows={1} value={heroe.nombre} onChange={(e) => actualizarCampo('nombre', e.target.value.replace(/\n/g, ' '))} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), e.currentTarget.blur())} placeholder="Sin nombre" aria-label="Nombre del héroe" />
                </div>
              )}
              <p className="mt-1">{[derivado.subcultura?.etiqueta || heroe.raza, `${heroe.clase} de nivel ${heroe.nivel}`, derivado.senda?.etiqueta].filter(Boolean).join(', ')}</p>
              <p className="tm-fila mt-2">
                {soloLectura && <Chip tono="oro">Solo lectura</Chip>}
                <Chip tono={sombra.estado === 'entero' ? '' : 'sombra'} Icono={Moon}>Sombra {sombra.total}/{sombra.maximo}{sombra.estado !== 'entero' && `, ${ESTADOS_SOMBRA[sombra.estado].etiqueta.toLowerCase()}`}</Chip>
                {heroe.distintivos.map((r) => <Chip key={r}>{r}</Chip>)}
              </p>
            </div>
          </div>
        </header>

        <Pestanas
          etiqueta="Secciones de la ficha"
          activa={pestana}
          onCambiar={setPestana}
          pestanas={PESTANAS.map(({ clave, etiqueta, Icono }) => ({ clave, etiqueta: clave === 'rasgos' && porElegir ? `${etiqueta} (${porElegir})` : etiqueta, Icono }))}
        />
        <div key={pestana} className="tm-aparece mt-4">
          <Panel ficha={ficha} comunidad={comunidad} soloLectura={soloLectura} irA={setPestana} />
        </div>

        {retratoAbierto && <VentanaRetrato ficha={heroe} onCambiar={soloLectura ? null : (cambios) => cambiar((h) => ({ ...h, ...cambios }))} onCerrar={() => setRetratoAbierto(false)} />}
      </div>
    </>
  );
}
