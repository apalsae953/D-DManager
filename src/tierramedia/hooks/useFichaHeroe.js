import { useCallback, useMemo, useState } from 'react';
import { normalizarHeroe, sincronizarEspejo } from '../motor/crear.js';
import { alDescansar, cambiarNivel, recalcularHeroe } from '../motor/heroe.js';

function establecerEnRuta(objeto, ruta, valor) {
  const [primera, ...resto] = ruta.split('.');
  return { ...objeto, [primera]: resto.length ? establecerEnRuta(objeto[primera] ?? {}, resto.join('.'), valor) : valor };
}

// La ficha abierta de un héroe: lo guardado, lo que se deriva de ello y las formas de
// cambiarlo. `cambiar(ficha => ficha)` es para lo que lleva su cuenta en el motor.
export function useFichaHeroe(inicial) {
  const [heroe, setHeroe] = useState(() => normalizarHeroe(inicial));
  const derivado = useMemo(() => recalcularHeroe(heroe), [heroe]);
  const [apoyo, setApoyo] = useState(null); // lo que da ventaja a la próxima tirada

  const cambiar = useCallback((cambio) => setHeroe(cambio), []);
  const actualizarCampo = useCallback((ruta, valor) => {
    setHeroe((antes) => {
      const despues = establecerEnRuta(antes, ruta, valor);
      return /^(cultura|subcultura|vocacion)/.test(ruta) ? sincronizarEspejo(despues) : despues;
    });
  }, []);
  const alternarAnulacion = useCallback((ruta, activada, valor) => setHeroe((antes) => establecerEnRuta(antes, `${ruta}.anulacion`, { activada, valor: valor ?? null })), []);

  const descansar = useCallback((largo) => setHeroe((antes) => alDescansar(antes, largo)), []);
  const subirNivel = useCallback((entradaVida) => setHeroe((antes) => cambiarNivel(antes, antes.nivel + 1, entradaVida || { modo: 'fijo' })), []);
  const bajarNivel = useCallback(() => setHeroe((antes) => cambiarNivel(antes, antes.nivel - 1)), []);

  const agregarA = useCallback((coleccion, elemento) => setHeroe((antes) => ({ ...antes, [coleccion]: [...(antes[coleccion] || []), { id: crypto.randomUUID(), ...elemento }] })), []);
  const actualizarEn = useCallback((coleccion, id, cambios) => setHeroe((antes) => ({ ...antes, [coleccion]: (antes[coleccion] || []).map((e) => (e.id === id ? { ...e, ...cambios } : e)) })), []);
  const eliminarDe = useCallback((coleccion, id) => setHeroe((antes) => ({ ...antes, [coleccion]: (antes[coleccion] || []).filter((e) => e.id !== id) })), []);

  return { heroe, setHeroe, derivado, apoyo, setApoyo, cambiar, actualizarCampo, alternarAnulacion, descansar, subirNivel, bajarNivel, agregarA, actualizarEn, eliminarDe };
}
