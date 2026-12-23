-- Paso 1 de 2. Solo añade y arregla: funciona también con la versión anterior de
-- la web. Se puede ejecutar más de una vez.

begin;

-- 1. La bitácora de la campaña se guarda en la cuenta, no solo en el navegador.
alter table public.partidas add column if not exists bitacora jsonb;

-- 2. Quien dirige puede sacar una ficha ajena de su campaña. Con un UPDATE normal
--    no puede: al quedar fuera, deja de tener permiso para verla y se rechaza.
create or replace function public.expulsar_personaje(p_personaje uuid)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  update public.personajes p
  set partida_id = null,
      datos_ficha = jsonb_set(p.datos_ficha, '{partida_id}', 'null'::jsonb)
  where p.id = p_personaje and public.es_master_de_partida(p.partida_id);

  if not found then
    raise exception 'Esa ficha no esta en ninguna de tus campanas';
  end if;
end;
$$;

-- 3. Unirse con código: no devuelve los apuntes de quien dirige, y quien dirige no
--    se apunta como jugador de su propia campaña.
create or replace function public.unirse_a_partida_por_codigo(p_codigo_invitacion text)
returns public.partidas
language plpgsql
security definer set search_path = ''
as $$
declare
  v_partida public.partidas;
begin
  select * into v_partida
  from public.partidas
  where codigo_invitacion = upper(trim(p_codigo_invitacion)) and esta_activa;

  if v_partida.id is null then
    raise exception 'Codigo de invitacion invalido o partida inactiva';
  end if;

  if v_partida.master_id <> auth.uid() then
    insert into public.miembros_partida (partida_id, usuario_id, rol)
    values (v_partida.id, auth.uid(), 'jugador')
    on conflict (partida_id, usuario_id) do nothing;
    v_partida.notas_master := null;
    v_partida.bitacora := null;
  end if;

  return v_partida;
end;
$$;

-- 4. Crear la cuenta no falla si el nombre ya está cogido: se le añade un número.
--    El nombre visible es el que la persona escribe al registrarse; de una cuenta
--    de Google no se copia el nombre real, porque los perfiles los ven todos.
create or replace function public.crear_perfil(p_id uuid, p_correo text, p_datos jsonb)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  v_visible text := nullif(trim(coalesce(p_datos->>'nombre_visible', p_datos->>'display_name')), '');
  v_base text := coalesce(nullif(trim(p_datos->>'nombre_usuario'), ''), v_visible, nullif(split_part(p_correo, '@', 1), ''), 'usuario');
  v_nombre text := v_base;
  v_vuelta int := 1;
begin
  while exists (select 1 from public.perfiles where nombre_usuario = v_nombre) loop
    v_vuelta := v_vuelta + 1;
    v_nombre := v_base || v_vuelta;
  end loop;

  insert into public.perfiles (id, nombre_usuario, nombre_visible, rol_cuenta)
  values (p_id, v_nombre, v_visible, case when p_datos->>'rol_cuenta' = 'master' then 'master' else 'jugador' end::public.rol_cuenta)
  on conflict (id) do nothing;
end;
$$;

create or replace function public.gestionar_usuario_nuevo()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  perform public.crear_perfil(new.id, new.email, coalesce(new.raw_user_meta_data, '{}'::jsonb));
  return new;
end;
$$;

-- Las cuentas que se quedaron sin perfil no podían guardar nada.
select public.crear_perfil(u.id, u.email, coalesce(u.raw_user_meta_data, '{}'::jsonb))
from auth.users u
where not exists (select 1 from public.perfiles p where p.id = u.id);

-- Y las que ya lo tienen recuperan el nombre que eligieron.
update public.perfiles p
set nombre_visible = nullif(trim(u.raw_user_meta_data->>'display_name'), '')
from auth.users u
where u.id = p.id and p.nombre_visible is null and nullif(trim(u.raw_user_meta_data->>'display_name'), '') is not null;

-- 5. Avisos de seguridad de Supabase: ruta de búsqueda fija, y nadie sin cuenta
--    puede llamar a estas funciones.
alter function public.actualizar_fecha_modificacion() set search_path = '';
alter function public.auto_confirm_user() set search_path = '';
alter function public.generar_codigo_invitacion() set search_path = '';
alter function public.es_master_de_partida(uuid) set search_path = '';
alter function public.es_miembro_de_partida(uuid) set search_path = '';

revoke execute on function
  public.actualizar_fecha_modificacion(),
  public.auto_confirm_user(),
  public.gestionar_usuario_nuevo(),
  public.crear_perfil(uuid, text, jsonb)
from public, anon, authenticated;

revoke execute on function
  public.generar_codigo_invitacion(),
  public.es_master_de_partida(uuid),
  public.es_miembro_de_partida(uuid),
  public.unirse_a_partida_por_codigo(text),
  public.expulsar_personaje(uuid)
from public, anon;

grant execute on function
  public.generar_codigo_invitacion(),
  public.es_master_de_partida(uuid),
  public.es_miembro_de_partida(uuid),
  public.unirse_a_partida_por_codigo(text),
  public.expulsar_personaje(uuid)
to authenticated;

commit;

-- Que la API vea ya la columna y la función nuevas.
notify pgrst, 'reload schema';
