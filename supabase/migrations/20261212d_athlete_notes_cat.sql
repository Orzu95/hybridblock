-- CJ4: Notiz-Kategorien und Anpinnen (Spalten sind eingespielt)
alter table public.athlete_notes add column if not exists cat text not null default 'allg';
alter table public.athlete_notes add column if not exists pin boolean not null default false;
alter table public.athlete_notes drop constraint if exists athlete_notes_cat_chk;
alter table public.athlete_notes add constraint athlete_notes_cat_chk check (cat in ('allg','verl','abspr','privat'));
-- Anpinnen nachträglich ändern (wartet auf Bestätigung)
drop policy if exists an_update on public.athlete_notes;
create policy an_update on public.athlete_notes for update to authenticated
  using (coach_id = (select auth.uid())) with check (coach_id = (select auth.uid()));
revoke update on public.athlete_notes from authenticated;
grant update (cat, pin) on public.athlete_notes to authenticated;
