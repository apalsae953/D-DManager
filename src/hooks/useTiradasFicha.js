import { useCallback, useMemo } from 'react';
import { useDados } from '../contexto/ContextoDados.jsx';
import { combinarModos } from '../motor/dados.js';
import { efectoEnTirada } from '../datos/condiciones.js';

// Tiradas de una ficha concreta: aplican solas la ventaja o desventaja que dan
// sus condiciones y su agotamiento. Vale para personajes y para hechiceros.
export function useTiradasFicha(ficha) {
  const { tirarPrueba, tirarDados } = useDados();

  const conEfectos = useCallback(
    (tipo, caracteristica, extras = []) => {
      const { modos, motivos, falla } = efectoEnTirada(ficha, tipo, caracteristica);
      const activos = extras.filter((e) => e?.modo);
      return {
        modo: combinarModos(...modos, ...activos.map((e) => e.modo)),
        motivo: [...motivos, ...activos.map((e) => e.motivo)].join(', ') || undefined,
        falla,
      };
    },
    [ficha]
  );

  const prueba = useCallback(
    (titulo, modificador) => tirarPrueba({ titulo, modificador, ...conEfectos('pruebas') }),
    [tirarPrueba, conEfectos]
  );

  const salvacion = useCallback(
    (titulo, modificador, caracteristica, opciones = {}) => {
      const { modo, motivo, falla } = conEfectos('salvaciones', caracteristica);
      return tirarPrueba({ titulo, modificador, modo, motivo: falla ? `Fallo automático: ${motivo}` : motivo, ...opciones });
    },
    [tirarPrueba, conEfectos]
  );

  // Ataque con su daño encadenado: si sale crítico, el daño dobla los dados.
  const ataque = useCallback(
    ({ nombre, bono, danio, rangoCritico, extras, alCritico, alAcertar }) =>
      tirarPrueba({
        titulo: nombre,
        modificador: bono,
        rangoCritico,
        esAtaque: true,
        ...conEfectos('ataque', undefined, extras),
        acciones: (resultado) => {
          // Quien tiene reglas propias de crítico (Jujutsu) decide sus acciones.
          if (resultado.critico && alCritico) return alCritico();
          if (!resultado.pifia && alAcertar) return alAcertar();
          const acciones = [];
          if (danio && !resultado.pifia) {
            acciones.push({
              etiqueta: resultado.critico ? 'Daño crítico' : 'Tirar daño',
              destacada: true,
              alPulsar: () => {
                const notacion = typeof danio === 'function' ? danio() : danio;
                if (notacion) tirarDados({ titulo: `Daño · ${nombre}`, notacion, critico: resultado.critico });
              },
            });
          }
          return acciones;
        },
      }),
    [tirarPrueba, tirarDados, conEfectos]
  );

  return useMemo(() => ({ prueba, salvacion, ataque, tirarDados, tirarPrueba }), [prueba, salvacion, ataque, tirarDados, tirarPrueba]);
}
