-- Charla de cada campaña (con mensajes privados) y biblioteca de lo que comparte la
-- gente. Solo añade: no toca nada de lo que ya hay. Sin ella la web funciona igual,
-- pero no enseña ninguna de las dos. Se puede ejecutar más de una vez.

begin;

-- 1. Charla -------------------------------------------------------------------------

create table if not exists public.mensajes (
  id uuid primary key default gen_random_uuid(),
  partida_id uuid not null references public.partidas(id) on delete cascade,
  autor_id uuid not null default auth.uid() references public.perfiles(id) on delete cascade,
  -- Vacío: lo lee toda la mesa. Si no, solo quien escribe y esta persona.
  destinatario_id uuid references public.perfiles(id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 1000),
  creado_en timestamptz not null default now()
);
create index if not exists mensajes_por_partida on public.mensajes (partida_id, creado_en desc);
alter table public.mensajes enable row level security;

-- Autor y fecha los pone la base: no se puede escribir en nombre de otra persona.
revoke all on public.mensajes from anon, authenticated;
grant select, delete on public.mensajes to authenticated;
grant insert (id, partida_id, destinatario_id, texto) on public.mensajes to authenticated;

drop policy if exists "mensajes_leer" on public.mensajes;
create policy "mensajes_leer" on public.mensajes for select to authenticated
  using (
    (public.es_master_de_partida(partida_id) or public.es_miembro_de_partida(partida_id))
    and (destinatario_id is null or (select auth.uid()) in (autor_id, destinatario_id))
  );

-- En privado, los jugadores escriben a quien dirige y quien dirige a sus jugadores.
drop policy if exists "mensajes_escribir" on public.mensajes;
create policy "mensajes_escribir" on public.mensajes for insert to authenticated
  with check (
    autor_id = (select auth.uid())
    and (
      (public.es_master_de_partida(partida_id) and (
        destinatario_id is null
        or exists (select 1 from public.miembros_partida m where m.partida_id = mensajes.partida_id and m.usuario_id = mensajes.destinatario_id)
      ))
      or (public.es_miembro_de_partida(partida_id) and (
        destinatario_id is null
        or exists (select 1 from public.partidas p where p.id = mensajes.partida_id and p.master_id = mensajes.destinatario_id)
      ))
    )
  );

-- Cada cual borra lo suyo; quien dirige, además, cualquiera de los que ve.
drop policy if exists "mensajes_borrar" on public.mensajes;
create policy "mensajes_borrar" on public.mensajes for delete to authenticated
  using (autor_id = (select auth.uid()) or public.es_master_de_partida(partida_id));

-- 2. Biblioteca ----------------------------------------------------------------------

create table if not exists public.biblioteca (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid not null default auth.uid() references public.perfiles(id) on delete cascade,
  sistema text not null check (sistema in ('dnd', 'jujutsu')),
  tipo text not null check (tipo in ('historia', 'campana', 'tecnica')),
  titulo text not null check (char_length(btrim(titulo)) between 1 and 80),
  descripcion text not null default '' check (char_length(descripcion) <= 400),
  contenido jsonb not null check (octet_length(contenido::text) <= 600000),
  creado_en timestamptz not null default now()
);
create index if not exists biblioteca_por_tipo on public.biblioteca (sistema, tipo, creado_en desc);
create index if not exists biblioteca_por_autor on public.biblioteca (autor_id);
alter table public.biblioteca enable row level security;

revoke all on public.biblioteca from anon, authenticated;
grant select, delete on public.biblioteca to authenticated;
grant insert (id, sistema, tipo, titulo, descripcion, contenido) on public.biblioteca to authenticated;

drop policy if exists "biblioteca_leer" on public.biblioteca;
create policy "biblioteca_leer" on public.biblioteca for select to authenticated using (true);

drop policy if exists "biblioteca_publicar" on public.biblioteca;
create policy "biblioteca_publicar" on public.biblioteca for insert to authenticated
  with check (
    autor_id = (select auth.uid())
    and (select count(*) from public.biblioteca b where b.autor_id = (select auth.uid())) < 50
  );

drop policy if exists "biblioteca_retirar" on public.biblioteca;
create policy "biblioteca_retirar" on public.biblioteca for delete to authenticated
  using (autor_id = (select auth.uid()));

commit;
