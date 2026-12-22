-- Parte del perito: firma, logo y gabinete para el informe, y comentarios.
--
-- Se puede ejecutar más de una vez, y también si ya se ejecutó la primera
-- versión (solo firma y logo). No borra ni cambia ningún dato existente.

-- ── Firma, logo y gabinete ──────────────────────────────────────────────────
-- Viven en la fila de cada perito, así que las protege la regla que ya existe
-- (`perfiles_own`: cada perito solo ve y cambia la suya). Las imágenes son PNG
-- en texto: no pasan por el bucket `anexos`, que aún es público (DT-11).
alter table public.perfiles add column if not exists firma              text;
alter table public.perfiles add column if not exists logo               text;
alter table public.perfiles add column if not exists gabinete           text;
alter table public.perfiles add column if not exists gabinete_direccion text;

alter table public.perfiles drop constraint if exists perfiles_firma_png;
alter table public.perfiles add  constraint perfiles_firma_png
  check (firma is null or (firma like 'data:image/png;base64,%' and length(firma) <= 500000));
alter table public.perfiles drop constraint if exists perfiles_logo_png;
alter table public.perfiles add  constraint perfiles_logo_png
  check (logo is null or (logo like 'data:image/png;base64,%' and length(logo) <= 500000));

-- ── Comentarios de los peritos ──────────────────────────────────────────────
-- Cada perito envía y ve solo los suyos. Nadie los cambia ni los borra desde la app.
create table if not exists public.comentarios (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  pantalla   text not null default '' check (length(pantalla) <= 60),
  texto      text not null check (length(btrim(texto)) between 1 and 2000)
);
create index if not exists comentarios_user_idx on public.comentarios (user_id, created_at);
alter table public.comentarios enable row level security;
revoke all on public.comentarios from anon, authenticated;
grant select, insert on public.comentarios to authenticated;

drop policy if exists "comentarios_insert_own" on public.comentarios;
create policy "comentarios_insert_own" on public.comentarios
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "comentarios_select_own" on public.comentarios;
create policy "comentarios_select_own" on public.comentarios
  for select to authenticated using (user_id = auth.uid());

-- Los administradores los leen todos, si el panel está instalado en esta base.
do $$ begin
  if to_regprocedure('public.is_admin()') is not null then
    drop policy if exists "comentarios_admin_select" on public.comentarios;
    create policy "comentarios_admin_select" on public.comentarios
      for select to authenticated using (public.is_admin());
  end if;
end $$;

-- Para que la API vea los cambios enseguida.
notify pgrst, 'reload schema';
