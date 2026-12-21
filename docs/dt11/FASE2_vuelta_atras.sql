-- DT-11 · Vuelta atrás de la Fase 2: deja el bucket como estaba (público).
-- Las direcciones públicas antiguas vuelven a funcionar al instante.
begin;

drop policy if exists "anexos_select_own_folder" on storage.objects;

create policy "anexos_select_public"
on storage.objects for select
to public
using (bucket_id = 'anexos');

update storage.buckets set public = true where id = 'anexos';

commit;
