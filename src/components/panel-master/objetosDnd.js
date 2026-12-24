import { objetosMagicos } from '../../dominio/generadores.js';
import { leerCapitulo } from '../../servicios/capitulosNormas.js';

const TIPOS = { Arma: 'Arma', Armadura: 'Armadura', Poción: 'Poción' };

// Los objetos mágicos del reglamento, listos para entregarlos a una ficha.
export async function cargarObjetosDnd() {
  const capitulo = await leerCapitulo('2024/objetos-magicos');
  return objetosMagicos(capitulo).map((o) => ({
    ...o,
    cosa: {
      lista: 'equipo',
      objeto: {
        id_instancia: 'nuevo',
        nombre: o.nombre,
        tipo: TIPOS[o.clase] || 'Otro',
        subtipo: `Objeto mágico ${o.rareza.toLowerCase()}`,
        coste: '—',
        peso: '—',
        cantidad: 1,
        descripcion: (o.sintonizacion ? 'Requiere sintonización. ' : '') + o.texto,
      },
    },
  }));
}
