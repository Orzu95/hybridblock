-- Review 01.12.2026: Befunde 12, 13, 14

-- 12: Athlet darf coach_id seiner Anfrage nicht frei setzen
drop policy if exists req_update on public.plan_requests;
create policy req_update on public.plan_requests as permissive for update to authenticated
  using ((user_id = (select auth.uid())) or (coach_id = (select auth.uid())))
  with check (
    ((user_id = (select auth.uid())) and not (coach_id is distinct from (select public.my_coach())))
    or (coach_id = (select auth.uid()))
  );

-- 13: fehlerhafte Coach- oder Plan-Daten eines Paares brechen den täglichen Lauf nicht mehr für alle ab
create or replace function public.coach_auto_run()
 returns integer
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  r record; n int := 0; d int; last date; txt text; due int;
begin
  for r in
    select p.id as ath, p.coach_id as coach, coalesce(nullif(s.summary->>'name', ''), p.display_name, p.username) as aname,
           c.coach_cfg->'auto' as a, s.summary as sm, pl.plan as plan
    from public.profiles p
    join public.profiles c on c.id = p.coach_id
    left join public.user_state s on s.user_id = p.id
    left join public.plans pl on pl.user_id = p.id
    where p.coach_id is not null and c.coach_cfg ? 'auto'
  loop
    begin
      if coalesce((r.a->'idle'->>'on')::boolean, false) then
        d := greatest(2, least(30, coalesce((r.a->'idle'->>'days')::int, 4)));
        last := case when coalesce(r.sm->>'lastTrain', '') ~ '^\d{4}-\d{2}-\d{2}' then left(r.sm->>'lastTrain', 10)::date end;
        txt := public.auto_txt(r.a->'idle'->>'txt', r.aname);
        if last is not null and txt is not null and current_date - last >= d
           and not exists (select 1 from public.messages m where m.athlete_id = r.ath and m.coach_id = r.coach
                           and m.ref->>'auto' = 'idle' and m.created_at > now() - make_interval(days => d)) then
          insert into public.messages (coach_id, athlete_id, sender, body, ref)
          values (r.coach, r.ath, r.coach, txt, jsonb_build_object('auto', 'idle'));
          n := n + 1;
        end if;
      end if;
      if coalesce((r.a->'form'->>'on')::boolean, false) and jsonb_typeof(r.plan->'cform'->'q') = 'array'
         and jsonb_array_length(r.plan->'cform'->'q') > 0 then
        due := coalesce((r.plan->'cform'->>'day')::int, 6);
        txt := public.auto_txt(r.a->'form'->>'txt', r.aname);
        if extract(isodow from current_date)::int - 1 = due and txt is not null
           and coalesce(r.sm->>'formLast', '') < current_date::text
           and not exists (select 1 from public.messages m where m.athlete_id = r.ath and m.coach_id = r.coach
                           and m.ref->>'auto' = 'form' and m.created_at > now() - interval '20 hours') then
          insert into public.messages (coach_id, athlete_id, sender, body, ref)
          values (r.coach, r.ath, r.coach, txt, jsonb_build_object('auto', 'form'));
          n := n + 1;
        end if;
      end if;
    exception when others then
      raise warning 'coach_auto_run: % / %: %', r.coach, r.ath, sqlerrm;
    end;
  end loop;
  return n;
end $function$;

-- 14: Bestenliste ohne Konto-ID; Tabelle nur noch für den Eigentümer lesbar, alle anderen lesen die Ansicht
drop policy if exists lb_sel on public.lift_board;
create policy lb_sel on public.lift_board for select to authenticated using (user_id = (select auth.uid()));
create or replace view public.lift_board_pub as
  select lift, e1rm, bw, sex, age_group, alias, updated_at, (user_id = auth.uid()) as me
  from public.lift_board;
revoke all on public.lift_board_pub from anon, public;
grant select on public.lift_board_pub to authenticated;
