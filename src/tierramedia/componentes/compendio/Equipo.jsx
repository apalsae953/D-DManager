import { useState } from 'react';
import { Backpack, Beer, Gem, Shield, Swords } from 'lucide-react';
import { Pestanas } from '../../../components/comunes/Pestanas.jsx';
import { nombreHerramienta } from '../../../datos/tierramedia/culturas.js';
import { ARMADURAS, ARMAS, decirPrecio, GASTOS, INSTRUMENTOS, JUEGOS, MONTURAS, OBJETOS, PRECIO_HERRAMIENTAS, propiedadesDe } from '../../../datos/tierramedia/equipo.js';
import { CUALIDADES, MALDICIONES } from '../../../datos/tierramedia/tesoro.js';
import { Tesoro } from '../mesa/Tesoro.jsx';
import { Cabecera, Desplegable, enLista, Original, Pagina, Placa, TituloConSenda } from '../ui.jsx';

const PARTES = [
  { clave: 'armas', etiqueta: 'Armas', Icono: Swords },
  { clave: 'armaduras', etiqueta: 'Armaduras', Icono: Shield },
  { clave: 'mochila', etiqueta: 'La mochila', Icono: Backpack },
  { clave: 'camino', etiqueta: 'Monturas y posada', Icono: Beer },
  { clave: 'tesoros', etiqueta: 'Tesoros', Icono: Gem },
];
const OBRA = { elfica: 'élfica', enana: 'enana', numenorea: 'de Númenor' };
const lista = (x) => (Array.isArray(x) ? x.join(', ') : x) || '—';

// Tabla que en el móvil se apila. `columnas`: [[título, (cosa) => valor]].
function Tabla({ de, columnas }) {
  return (
    <table className="tm-tabla es-apilable">
      <thead><tr>{columnas.map(([t]) => <th key={t}>{t}</th>)}</tr></thead>
      <tbody>
        {de.map((x, i) => (
          <tr key={x.clave || i}>{columnas.map(([t, valor], j) => <td key={t} data-etiqueta={j ? `${t}:` : undefined}>{valor(x)}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );
}
const conNombre = (x) => <><b>{x.etiqueta}</b><br /><Original>{x.nombre}</Original></>;
const deLista = ([etiqueta, nombre]) => conNombre({ etiqueta, nombre });
const libras = (n) => (n ? `${String(n).replace('.', ',')} lb` : '—');

export function Equipo() {
  const [parte, setParte] = useState('armas');
  return (
    <Pagina>
      <Cabecera seccion="equipo" titulo="Equipo" />
      <Pestanas pestanas={PARTES} activa={parte} onCambiar={setParte} etiqueta="Tipos de equipo" plegable />
      <div key={parte} className="tm-aparece mt-4">
        {parte === 'armas' && [['sencillas', 'Sencillas'], ['marciales', 'Marciales']].map(([g, titulo]) => (
          <section key={g}>
            <TituloConSenda>{titulo}</TituloConSenda>
            <Placa><Tabla de={ARMAS.filter((a) => a.grupo === g)} columnas={[['Arma', conNombre], ['Daño', (a) => `${a.dano} ${a.tipo}`], ['Propiedades', (a) => lista(propiedadesDe(a))], ['Peso', (a) => libras(a.peso)], ['Precio', (a) => decirPrecio(a.precio)]]} /></Placa>
          </section>
        ))}
        {parte === 'armaduras' && <Placa><Tabla de={ARMADURAS} columnas={[['Armadura', conNombre], ['Tipo', (a) => a.subtipo], ['CA', (a) => (a.subtipo === 'Escudo' ? `+${a.ca}` : a.ca)], ['Estorba', (a) => (a.estorba ? 'Sí' : 'No')], ['Peso', (a) => libras(a.peso)], ['Precio', (a) => decirPrecio(a.precio)]]} /></Placa>}
        {parte === 'mochila' && (
          <>
            <Placa><Tabla de={OBJETOS} columnas={[['Objeto', conNombre], ['Qué hace', (o) => o.texto || '—'], ['Peso', (o) => libras(o.peso)], ['Precio', (o) => decirPrecio(o.precio)]]} /></Placa>
            <TituloConSenda>Herramientas</TituloConSenda>
            <Placa><Tabla de={PRECIO_HERRAMIENTAS} columnas={[['Útiles', ([c]) => <b>{nombreHerramienta(c)}</b>], ['Peso', ([, , n]) => libras(n)], ['Precio', ([, p]) => decirPrecio(p)]]} /></Placa>
            <TituloConSenda>Música y juegos</TituloConSenda>
            <div className="tm-dos">
              <Placa titulo="Instrumentos"><Tabla de={INSTRUMENTOS} columnas={[['Instrumento', deLista], ['Peso', (x) => libras(x[3])], ['Precio', (x) => decirPrecio(x[2])]]} /></Placa>
              <Placa titulo="Juegos"><Tabla de={JUEGOS} columnas={[['Juego', deLista], ['Peso', (x) => libras(x[3])], ['Precio', (x) => decirPrecio(x[2])]]} /></Placa>
            </div>
          </>
        )}
        {parte === 'camino' && (
          <div className="tm-dos">
            <Placa titulo="Monturas"><Tabla de={MONTURAS} columnas={[['Montura', conNombre], ['Velocidad', (m) => `${m.velocidad} pies`], ['Carga', (m) => libras(m.carga)], ['Constitución', (m) => `${m.constitucion} (+1)`], ['Precio', (m) => decirPrecio(m.precio)]]} /></Placa>
            <Placa titulo="En la posada"><Tabla de={GASTOS} columnas={[['Qué', deLista], ['Precio', (x) => decirPrecio(x[2])]]} /></Placa>
          </div>
        )}
        {parte === 'tesoros' && (
          <div className="tm-pila">
            <Tesoro />
            <Placa titulo="Cualidades de las armas famosas">
              {CUALIDADES.map((c) => <Desplegable key={c.clave} titulo={c.etiqueta} original={c.nombre}><p>{c.texto}</p>{c.de.length > 0 && <p className="tm-nota">Solo en obra {enLista(c.de.map((x) => OBRA[x]))}.</p>}</Desplegable>)}
            </Placa>
            <Placa titulo="Maldiciones">{MALDICIONES.map(([etiqueta, nombre, texto]) => <Desplegable key={nombre} titulo={etiqueta} original={nombre}><p>{texto}</p></Desplegable>)}</Placa>
          </div>
        )}
      </div>
    </Pagina>
  );
}
