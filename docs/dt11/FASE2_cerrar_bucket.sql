-- DT-11 · Fase 2 — CERRAR el bucket `anexos`. BORRADOR: NO SE HA EJECUTADO.
-- No está en supabase/migrations/ a propósito: no debe aplicarse sola.
-- Orden: 1) desplegar el código de la Fase 1 (firma de enlaces) en el entorno;
-- 2) hacer copia de seguridad; 3) ejecutar este archivo en el proyecto de TEST
-- y probar; 4) solo después, en producción, en la misma ventana que el paso a main.

begin;

update storage.buckets set public = false where id = 'anexos';

drop policy if exists "anexos_select_public" on storage.objects;

-- Lectura (y firma de enlaces): solo usuarios con sesión y solo su carpeta.
create policy "anexos_select_own_folder"
on storage.objects for select
to authenticated
using (
  bucket_id = 'anexos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

commit;
