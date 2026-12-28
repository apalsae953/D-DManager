import { useCallback, useMemo } from 'react';
import { useDados } from '../../contexto/ContextoDados.jsx';
import { efectoEnTirada } from '../../datos/condiciones.js';
import { combinarModos } from '../../motor/dados.js';
import { conMasDados, estorboDe } from '../motor/equipo.js';
import { estadoSombra } from '../motor/sombra.js';

const CON_CUERPO = ['fue', 'des', 'con'];

// Tiradas de un héroe. A lo que ya hacen las condiciones de 5e se suma lo de este
// manual: la angustia, la carga y la armadura que estorba dan desventaja, y quien está
// abatido falla siempre con un 1 o un 2.
// `ficha` es lo que da `useFichaHeroe`. Su `apoyo` (Comunidad o inspiración recién
// gastada) da ventaja a la siguiente tirada y se acaba con ella.
export function useTiradasHeroe({ heroe, derivado, apoyo, setApoyo }) {
  const { tirarPrueba: tirar, tirarDados } = useDados();
  const tirarPrueba = useCallback(
    (opciones) => {
      const resultado = tirar(opciones);
      if (apoyo) setApoyo(null);
      return resultado;
    },
    [tirar, apoyo, setApoyo]
  );

  const contexto = useCallback(
    (tipo, caracteristica, extras = []) => {
      const { modos, motivos, falla } = efectoEnTirada(heroe, tipo, caracteristica);
      const { estado } = estadoSombra(heroe);
      const activos = [
        ...extras.filter((e) => e?.modo),
        ...(apoyo ? [{ modo: 'ventaja', motivo: apoyo }] : []),
        ...(estado === 'angustiado' ? [{ modo: 'desventaja', motivo: 'Angustiado' }] : []),
        ...(derivado.carga.nivel === 2 && CON_CUERPO.includes(caracteristica) ? [{ modo: 'desventaja', motivo: 'Vas muy cargado' }] : []),
      ];
      return {
        modo: combinarModos(...modos, ...activos.map((e) => e.modo)),
        motivo: [...motivos, ...activos.map((e) => e.motivo), ...(estado !== 'entero' ? ['un 1 o un 2 falla siempre'] : [])].join(', ') || undefined,
        falla,
      };
    },
    [heroe, derivado, apoyo]
  );

  const prueba = useCallback((titulo, modificador, caracteristica, extras) => tirarPrueba({ titulo, modificador, ...contexto('pruebas', caracteristica, extras) }), [tirarPrueba, contexto]);

  const habilidad = useCallback(
    ({ clave, etiqueta, caracteristica }) => prueba(etiqueta, derivado.habilidades[clave].valor, caracteristica, clave === 'sigilo' && estorboDe(heroe).sigilo ? [{ modo: 'desventaja', motivo: 'La armadura estorba' }] : []),
    [prueba, derivado, heroe]
  );

  const salvacion = useCallback(
    (nombre, caracteristica, extras = []) => {
      const { valor, ventaja } = derivado.salvaciones[caracteristica];
      const { modo, motivo, falla } = contexto('salvaciones', caracteristica, [...(ventaja ? [{ modo: 'ventaja', motivo: ventaja }] : []), ...extras]);
      return tirarPrueba({ titulo: `Salvación de ${nombre}`, modificador: valor, modo, motivo: falla ? `Fallo automático: ${motivo}` : motivo });
    },
    [tirarPrueba, contexto, derivado]
  );

  // Un ataque con su daño encadenado. `ataque` es lo que da `datosDeArma`.
  const atacar = useCallback(
    (ataque, { dosManos = false } = {}) =>
      tirarPrueba({
        titulo: ataque.nombre,
        modificador: ataque.ataque,
        rangoCritico: ataque.critico,
        esAtaque: true,
        ...contexto('ataque', ataque.caracteristica),
        acciones: (resultado) => {
          if (resultado.pifia) return [];
          const base = dosManos && ataque.dosManos ? ataque.dosManos : ataque.danio;
          const notacion = resultado.critico ? conMasDados(base, ataque.dadosCritico) : base;
          const danio = (furtivo) => () => {
            tirarDados({ titulo: `Daño, ${ataque.nombre}`, notacion, critico: resultado.critico });
            if (furtivo) tirarDados({ titulo: 'Ataque furtivo', notacion: ataque.furtivo, critico: resultado.critico });
          };
          return [
            { etiqueta: resultado.critico ? 'Daño crítico' : 'Tirar daño', destacada: true, alPulsar: danio(false) },
            ...(ataque.furtivo ? [{ etiqueta: `Solo el furtivo (${ataque.furtivo})`, alPulsar: () => tirarDados({ titulo: 'Ataque furtivo', notacion: ataque.furtivo, critico: resultado.critico }) }] : []),
          ];
        },
      }),
    [tirarPrueba, tirarDados, contexto]
  );

  return useMemo(() => ({ prueba, habilidad, salvacion, atacar, tirarDados, tirarPrueba }), [prueba, habilidad, salvacion, atacar, tirarDados, tirarPrueba]);
}
