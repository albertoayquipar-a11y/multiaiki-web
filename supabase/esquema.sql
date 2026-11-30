-- ===========================================================
-- Multi/ATE — base de datos de la web (Supabase)
--
-- Cópialo entero y pégalo en Supabase > SQL Editor > Run.
-- Se puede correr más de una vez sin romper nada.
-- ===========================================================

-- 1. La tabla. Es una sola: clave -> valor.
--    La clave es la misma que está en index.html (data-t / data-img).
create table if not exists public.contenido (
  clave       text primary key,
  valor       text not null,
  actualizado timestamptz not null default now()
);

comment on table public.contenido is
  'Textos y fotos editables de la web. La clave coincide con data-t/data-img en index.html.';

-- Guarda solo la fecha del último cambio (no es auditoría, es referencia).
create or replace function public.tocar_actualizado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado := now();
  return new;
end;
$$;

drop trigger if exists contenido_actualizado on public.contenido;
create trigger contenido_actualizado
  before update on public.contenido
  for each row execute function public.tocar_actualizado();

-- 2. Permisos: cualquiera LEE (es una web pública),
--    solo quien inició sesión ESCRIBE.
alter table public.contenido enable row level security;

drop policy if exists "cualquiera puede leer" on public.contenido;
create policy "cualquiera puede leer"
  on public.contenido for select
  to anon, authenticated
  using (true);

drop policy if exists "solo con sesion se escribe" on public.contenido;
create policy "solo con sesion se escribe"
  on public.contenido for insert
  to authenticated
  with check (true);

drop policy if exists "solo con sesion se corrige" on public.contenido;
create policy "solo con sesion se corrige"
  on public.contenido for update
  to authenticated
  using (true)
  with check (true);

-- 3. El balde de las fotos. Público para leer: son fotos de la vitrina.
insert into storage.buckets (id, name, public)
values ('fotos', 'fotos', true)
on conflict (id) do update set public = true;

drop policy if exists "fotos: cualquiera mira" on storage.objects;
create policy "fotos: cualquiera mira"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'fotos');

drop policy if exists "fotos: solo con sesion se sube" on storage.objects;
create policy "fotos: solo con sesion se sube"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'fotos');

drop policy if exists "fotos: solo con sesion se reemplaza" on storage.objects;
create policy "fotos: solo con sesion se reemplaza"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'fotos')
  with check (bucket_id = 'fotos');

drop policy if exists "fotos: solo con sesion se borra" on storage.objects;
create policy "fotos: solo con sesion se borra"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'fotos');

-- ===========================================================
-- Después de correr esto:
--   Authentication > Users > Add user  -> crea TU usuario con correo y clave.
--   Authentication > Providers > Email -> deja "Confirm email" apagado o
--   confirma el correo, si no el panel no te deja entrar.
--   Y apaga "Enable sign-ups" para que nadie más pueda registrarse.
-- ===========================================================
