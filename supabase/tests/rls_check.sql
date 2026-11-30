-- RLS-Prüfung (Business-Analyse/Review 01.12.2026). Läuft in einer Transaktion, die zurückgerollt wird; ändert nichts.
-- Erwartung: Fremde sehen nichts; ein Coach sieht Stand und Plan seiner Athleten, aber nie deren private_state;
-- Schreibversuche auf fremde Zeilen schlagen fehl. Ausgabe: eine Zeile mit Zählern und ok-Feldern.
begin;
create temp table _r (k text, v bigint) on commit drop;
grant all on _r to authenticated;

-- 1) Fremder ohne Profil
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
insert into _r select 'x_user_state', count(*) from public.user_state;
insert into _r select 'x_user_state_hist', count(*) from public.user_state_hist;
insert into _r select 'x_plans', count(*) from public.plans;
insert into _r select 'x_private_state', count(*) from public.private_state;
insert into _r select 'x_messages', count(*) from public.messages;
insert into _r select 'x_profiles_other', count(*) from public.profiles;
insert into _r select 'x_lift_board', count(*) from public.lift_board;
insert into _r select 'x_account_recovery', count(*) from public.account_recovery;
insert into _r select 'x_reset_tokens', count(*) from public.reset_tokens;
insert into _r select 'x_operators', count(*) from public.operators;
insert into _r select 'x_media_items', count(*) from public.media_items;
insert into _r select 'x_athlete_notes', count(*) from public.athlete_notes;
insert into _r select 'x_appointments', count(*) from public.appointments;
with u as (update public.user_state set summary = summary returning 1) insert into _r select 'x_update_user_state', count(*) from u;
with u as (update public.plans set plan = plan returning 1) insert into _r select 'x_update_plans', count(*) from u;
reset role;

-- 2) Coach mit Athleten (der Coach mit den meisten Athleten)
create temp table _c on commit drop as
  select coach_id as id, count(*) n from public.profiles where coach_id is not null group by 1 order by 2 desc limit 1;
grant all on _c to authenticated;
insert into _r select 'coach_athletes', coalesce((select n from _c), 0);
insert into _r select 'coach_athletes_private_rows', count(*) from public.private_state p join public.profiles a on a.id = p.user_id where a.coach_id = (select id from _c);
insert into _r select 'coach_athletes_state_rows', count(*) from public.user_state s join public.profiles a on a.id = s.user_id where a.coach_id = (select id from _c);
select set_config('request.jwt.claims', json_build_object('sub', (select id from _c), 'role', 'authenticated')::text, true);
set local role authenticated;
insert into _r select 'c_user_state_athletes', count(*) from public.user_state s where s.user_id <> (select id from _c);
insert into _r select 'c_private_state_athletes', count(*) from public.private_state p where p.user_id <> (select id from _c);
insert into _r select 'c_user_state_hist_athletes', count(*) from public.user_state_hist h where h.user_id <> (select id from _c);
reset role;

select json_object_agg(k, v) as counts,
  (select bool_and(v = 0) from _r where k like 'x\_%') as stranger_sees_nothing,
  (select v from _r where k = 'c_private_state_athletes') = 0 as coach_no_private,
  (select v from _r where k = 'c_user_state_athletes') <= (select v from _r where k = 'coach_athletes_state_rows') as coach_only_own_athletes
from _r;
rollback;
