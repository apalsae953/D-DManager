-- Paso 2 de 2. SOLO con la versión nueva de la web ya publicada: la anterior
-- buscaba el código leyendo todas las campañas, y con esto nadie podría unirse.

begin;

-- Cada cuenta ve únicamente las campañas que dirige o en las que juega.
alter policy "partidas_seleccionar_miembros" on public.partidas
  using (master_id = auth.uid() or public.es_miembro_de_partida(id));

-- Solo se entra con el código, a través de `unirse_a_partida_por_codigo`.
drop policy if exists "miembros_partida_insertar_propio" on public.miembros_partida;

commit;
