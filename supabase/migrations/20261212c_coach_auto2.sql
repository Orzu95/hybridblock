-- CJ2: weitere automatische Nachrichten (zusätzlich zu coach_auto_run, nichts wird ersetzt)
--  end   Plan endet bald (letzte Planwoche, summary.wLeft = 0), höchstens einmal in 10 Tagen
--  pr    Glückwunsch zu einem neuen Rekord (summary.prLast {d, txt} von heute/gestern), höchstens einmal in 2 Tagen, Platzhalter {rekord}
--  seq   Begleit-Folge Tag 3 / 7 / 14 nach Start mit dem Coach (summary.coachSince, sonst erste Nachricht), je Tag eigener Text
create or replace function public.coach_auto_run2() returns integer
language plpgsql security definer set search_path to '' as $$
declare
  r record; n int := 0; txt text; since date; dd int; k text;
begin
  for r in
    select p.id as ath, p.coach_id as coach, coalesce(nullif(s.summary->>'name', ''), p.display_name, p.username) as aname,
           c.coach_cfg->'auto' as a, s.summary as sm
    from public.profiles p
    join public.profiles c on c.id = p.coach_id
    left join public.user_state s on s.user_id = p.id
    where p.coach_id is not null and c.coach_cfg ? 'auto'
  loop
    -- a) Plan endet bald
    if coalesce((r.a->'end'->>'on')::boolean, false) and coalesce(r.sm->>'wLeft', '') = '0' then
      txt := public.auto_txt(r.a->'end'->>'txt', r.aname);
      if txt is not null and not exists (select 1 from public.messages m where m.athlete_id = r.ath and m.coach_id = r.coach
                                          and m.ref->>'auto' = 'end' and m.created_at > now() - interval '10 days') then
        insert into public.messages (coach_id, athlete_id, sender, body, ref) values (r.coach, r.ath, r.coach, txt, jsonb_build_object('auto', 'end'));
        n := n + 1;
      end if;
    end if;
    -- b) Rekord
    if coalesce((r.a->'pr'->>'on')::boolean, false) and coalesce(r.sm->'prLast'->>'d', '') >= (current_date - 1)::text then
      txt := public.auto_txt(replace(coalesce(r.a->'pr'->>'txt', ''), '{rekord}', left(coalesce(r.sm->'prLast'->>'txt', ''), 80)), r.aname);
      if txt is not null and not exists (select 1 from public.messages m where m.athlete_id = r.ath and m.coach_id = r.coach
                                          and m.ref->>'auto' = 'pr' and m.created_at > now() - interval '2 days') then
        insert into public.messages (coach_id, athlete_id, sender, body, ref) values (r.coach, r.ath, r.coach, txt, jsonb_build_object('auto', 'pr'));
        n := n + 1;
      end if;
    end if;
    -- c) Begleit-Folge
    if coalesce((r.a->'seq'->>'on')::boolean, false) then
      since := case when coalesce(r.sm->>'coachSince', '') ~ '^\d{4}-\d{2}-\d{2}' then left(r.sm->>'coachSince', 10)::date
                    else (select min(m.created_at)::date from public.messages m where m.athlete_id = r.ath and m.coach_id = r.coach) end;
      if since is not null then
        dd := current_date - since;
        k := case dd when 3 then 'd3' when 7 then 'd7' when 14 then 'd14' end;
        if k is not null then
          txt := public.auto_txt(r.a->'seq'->>k, r.aname);
          if txt is not null and not exists (select 1 from public.messages m where m.athlete_id = r.ath and m.coach_id = r.coach
                                              and m.ref->>'auto' = 'seq' and m.ref->>'k' = k) then
            insert into public.messages (coach_id, athlete_id, sender, body, ref) values (r.coach, r.ath, r.coach, txt, jsonb_build_object('auto', 'seq', 'k', k));
            n := n + 1;
          end if;
        end if;
      end if;
    end if;
  end loop;
  return n;
end $$;
revoke all on function public.coach_auto_run2() from public, anon, authenticated;
select cron.schedule('coach_auto2', '7 7 * * *', 'select public.coach_auto_run2()');
