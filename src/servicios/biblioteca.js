import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient.js';
import { nombreDePerfil } from '../dominio/mesaCampana.js';
import { SISTEMA_DND, SISTEMA_JUJUTSU } from '../dominio/sistemas.js';
import { faltaEnLaBase } from './errores.js';

// La biblioteca de lo que comparte la gente. Hace falta sesión y que la base de datos
// tenga la tabla: si no, `useHayBiblioteca` es falso y no se enseña.

const MAXIMO = 200;
let tabla = null; // null: aún no se sabe

async function comprobar() {
  const { data } = await supabase.auth.getSession();
  if (!data?.session) return false;
  if (tabla !== null) return tabla;
  const { error } = await supabase.from('biblioteca').select('id').limit(1);
  if (!error || faltaEnLaBase(error)) tabla = !error;
  return !error;
}

// La tabla solo admite D&D y Jujutsu: para la Tierra Media hace falta una migración.
const CON_BIBLIOTECA = [SISTEMA_DND, SISTEMA_JUJUTSU];
export function useHayBiblioteca(sistema) {
  const [hay, setHay] = useState(Boolean(tabla));
  useEffect(() => {
    let vivo = true;
    comprobar().then((r) => vivo && setHay(r));
    return () => {
      vivo = false;
    };
  }, []);
  return hay && CON_BIBLIOTECA.includes(sistema);
}

export async function listarBiblioteca(sistema, tipo) {
  const { data: sesion } = await supabase.auth.getSession();
  const { data, error } = await supabase
    .from('biblioteca')
    .select('id, autor_id, titulo, descripcion, creado_en, perfiles(nombre_visible, nombre_usuario)')
    .eq('sistema', sistema)
    .eq('tipo', tipo)
    .order('creado_en', { ascending: false })
    .limit(MAXIMO);
  if (error) throw error;
  const yo = sesion?.session?.user?.id;
  return data.map((f) => ({ id: f.id, titulo: f.titulo, descripcion: f.descripcion, fecha: f.creado_en, autor: nombreDePerfil(f.perfiles), mia: f.autor_id === yo }));
}

export async function pedirContenido(id) {
  const { data, error } = await supabase.from('biblioteca').select('contenido').eq('id', id).maybeSingle();
  if (error) throw error;
  return data?.contenido ?? null;
}

export async function publicar({ sistema, tipo, titulo, descripcion, contenido }) {
  const { error } = await supabase.from('biblioteca').insert({ sistema, tipo, titulo, descripcion, contenido });
  if (error) throw error;
}

export async function retirar(id) {
  const { error } = await supabase.from('biblioteca').delete().eq('id', id);
  if (error) throw error;
}
