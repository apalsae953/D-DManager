-- La imagen propia que abre cada modo, guardada en la cuenta para verla en todos los
-- aparatos: una por persona y modo. Las demás se quedan en el navegador de cada cual.
-- Solo añade: no toca nada de lo que ya hay. Sin ella la web funciona igual, con todas
-- en el navegador. Se puede ejecutar más de una vez.

begin;

create table if not exists public.imagenes_entrada (
  usuario_id uuid not null default auth.uid() references public.perfiles(id) on delete cascade,
  sistema text not null check (sistema in ('dnd', 'jujutsu')),
  -- Cambia con cada imagen: así un aparato sabe si ya tiene esta sin descargarla.
  imagen_id uuid not null,
  imagen text not null check (imagen like 'data:image/%' and octet_length(imagen) <= 1200000),
  foco jsonb check (foco is null or octet_length(foco::text) <= 100),
  creado_en timestamptz not null default now(),
  primary key (usuario_id, sistema)
);
alter table public.imagenes_entrada enable row level security;

-- De quién es lo pone la base: no se puede escribir en nombre de otra persona.
revoke all on public.imagenes_entrada from anon, authenticated;
grant select, delete on public.imagenes_entrada to authenticated;
grant insert (sistema, imagen_id, imagen, foco), update (sistema, imagen_id, imagen, foco) on public.imagenes_entrada to authenticated;

-- Es personal: ni la mesa ni quien dirige la ven.
drop policy if exists "imagenes_entrada_propias" on public.imagenes_entrada;
create policy "imagenes_entrada_propias" on public.imagenes_entrada for all to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));

commit;
