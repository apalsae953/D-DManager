import { useEffect, useState } from 'react';
import { BookmarkMinus, BookmarkPlus, Check, ExternalLink, Swords } from 'lucide-react';
import { COLABORACION } from '../../datos/bichopedia/colaboraciones.js';
import { PROCEDENCIAS, fichaDe } from '../../dominio/bichopedia.js';
import { leerCapitulo } from '../../servicios/capitulosNormas.js';
import { CuerpoFichaMonstruo } from '../bestiario/CuerpoFichaMonstruo.jsx';
import { Ventana } from '../comunes/Ventana.jsx';
import { etiquetaTipo, iniciativaDe } from '../panel-master/criaturasDnd.js';
import { Cromo } from './Cromo.jsx';
import { PodemosConEl } from './PodemosConEl.jsx';

// La criatura entera de un cromo. Las del reglamento se descargan al abrirlas.
function useFicha(cromo) {
  const [estado, setEstado] = useState({});
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    let vivo = true;
    setEstado({});
    fichaDe(cromo, leerCapitulo).then(
      (monstruo) => vivo && setEstado({ monstruo }),
      () => vivo && setEstado({ fallo: true })
    );
    return () => {
      vivo = false;
    };
  }, [cromo, intento]);
  return { ...estado, reintentar: () => setIntento((n) => n + 1) };
}

// Ficha de un cromo: qué es, si el grupo puede con él, sus cifras y de dónde sale.
//  - `campana`: si se abre desde el panel de una campaña, lo que se puede hacer en ella.
//  - `onLlevar(cromo)`: fuera de una campaña, para elegir a cuál va.
//  - `onGuardar(monstruo)`: copia en el bestiario propio. `guardado` si ya está.
export function FichaBicho({ cromo, onCerrar, grupo, onGrupo, cuantos, onCuantos, campana, onLlevar, onGuardar, guardado, sorpresa }) {
  const { monstruo, fallo, reintentar } = useFicha(cromo);
  const [guardando, setGuardando] = useState(false);
  const colab = COLABORACION[cromo.colab];
  const procedencia = PROCEDENCIAS[cromo.ficha];
  const propia = cromo.colab === 'propias';
  const fichado = campana?.fichados.has(cromo.id);
  // Con la ficha entera se sabe su iniciativa de verdad; si no ha llegado, sale de su destreza.
  const conCifras = monstruo ? { ...cromo, iniciativa: iniciativaDe(monstruo) } : cromo;

  const guardar = async () => {
    setGuardando(true);
    await onGuardar(monstruo);
    setGuardando(false);
  };

  const pie = (
    <>
      {onGuardar && !propia && (
        <button type="button" className="pz-btn" disabled={!monstruo || guardado || guardando} onClick={guardar}>
          {guardado ? <Check aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}
          {guardado ? 'Ya está en tu bestiario' : 'Copiar a mi bestiario'}
        </button>
      )}
      {campana && !propia && (
        <button type="button" className="pz-btn" onClick={() => (fichado ? campana.onSoltar(cromo) : campana.onFichar(conCifras))}>
          {fichado ? <BookmarkMinus aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}
          {fichado ? 'Quitar de fichados' : 'Fichar para luego'}
        </button>
      )}
      {campana ? (
        <button type="button" className="pz-btn es-fuerte" onClick={() => campana.onAIniciativa(conCifras, cuantos)}>
          <Swords aria-hidden="true" /> {cuantos === 1 ? 'A la iniciativa' : `${cuantos} a la iniciativa`}
        </button>
      ) : (
        onLlevar && (
          <button type="button" className="pz-btn es-fuerte" onClick={() => onLlevar(conCifras)}>
            <Swords aria-hidden="true" /> Llevar a una campaña
          </button>
        )
      )}
    </>
  );

  return (
    <Ventana titulo={cromo.nombre} onCerrar={onCerrar} ancho="es-ancha" className="bp-ventana" pie={pie}>
      <div className={`bp-cabeza ${sorpresa ? 'es-sorpresa' : ''}`} style={{ '--bp': colab.color }}>
        <Cromo cromo={cromo} fichado={fichado} />
        <div className="bp-presenta">
          <p className="bp-tipo">
            {cromo.original && cromo.original !== cromo.nombre && <span lang="en">{cromo.original}</span>}
            {etiquetaTipo(cromo.tipo)}, {cromo.tamano?.toLowerCase()}
          </p>
          <p className="bp-chiste">{cromo.chiste}</p>
          <p>
            <b>Si diriges:</b> {cromo.consejo}
          </p>
          <p className="bp-de">
            <b>{colab.nombre}.</b> {colab.libro}. {colab.de}.
          </p>
        </div>
      </div>

      <PodemosConEl px={cromo.px} grupo={grupo} onGrupo={onGrupo} cuantos={cuantos} onCuantos={onCuantos} />

      {monstruo && <CuerpoFichaMonstruo monstruo={monstruo} />}
      {!monstruo && !fallo && <p className="cp-vacio cp-hueco">Buscando su ficha…</p>}
      {fallo && (
        <div className="cp-aviso">
          <p>No se ha podido abrir la ficha entera. Revisa la conexión.</p>
          <button type="button" className="pz-btn mt-2" onClick={reintentar}>
            Probar otra vez
          </button>
        </div>
      )}

      <div className="bp-origen">
        <p>
          <b>{procedencia.etiqueta}.</b> {procedencia.texto} {cromo.nota}
        </p>
        {cromo.origen && <p>{cromo.origen}</p>}
        {cromo.enlace && (
          <a href={cromo.enlace} target="_blank" rel="noreferrer">
            Ver de dónde sale <ExternalLink aria-hidden="true" />
          </a>
        )}
      </div>
    </Ventana>
  );
}
