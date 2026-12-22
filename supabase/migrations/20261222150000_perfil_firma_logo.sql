-- Logo y firma del perito, para el informe (Word y PDF).
--
-- Se guardan como imagen PNG en texto dentro de su propia fila de `perfiles`.
-- Así las protege la regla que ya existe (`perfiles_own`: cada perito solo ve
-- y cambia su fila) y no pasan por el bucket `anexos`, que aún es público (DT-11).
--
-- Se puede ejecutar más de una vez. No toca ningún dato existente.

alter table public.perfiles add column if not exists firma text;
alter table public.perfiles add column if not exists logo  text;

alter table public.perfiles drop constraint if exists perfiles_firma_png;
alter table public.perfiles add  constraint perfiles_firma_png
  check (firma is null or (firma like 'data:image/png;base64,%' and length(firma) <= 500000));

alter table public.perfiles drop constraint if exists perfiles_logo_png;
alter table public.perfiles add  constraint perfiles_logo_png
  check (logo is null or (logo like 'data:image/png;base64,%' and length(logo) <= 500000));

-- Para que la API vea las columnas nuevas enseguida.
notify pgrst, 'reload schema';
