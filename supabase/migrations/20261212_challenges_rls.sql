-- REV-034: Challenges absichern
-- 1) Mitglieder sehen keine fremden Konto-IDs mehr: Tabelle nur eigene Zeilen, Rangliste über challenge_board() ohne user_id
-- 2) Direktes Eintragen nur in eigene Challenges (Ersteller); alle anderen nur per Code über join_challenge()
-- 3) Update nur für progress, alias, updated_at (kein Wechsel von challenge_id / user_id)
-- 4) join_challenge(): höchstens 10 Fehlversuche pro Stunde und Konto

drop policy if exists chm_sel on public.challenge_members;
create policy chm_sel on public.challenge_members for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists chm_ins on public.challenge_members;
create policy chm_ins on public.challenge_members for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.challenges c where c.id = challenge_id and c.created_by = (select auth.uid()))
  );

revoke update on public.challenge_members from authenticated;
grant update (progress, alias, updated_at) on public.challenge_members to authenticated;

-- Rangliste: nur Mitglieder derselben Challenge, ohne Konto-IDs
create or replace function public.challenge_board(p_ids uuid[])
returns table (challenge_id uuid, alias text, progress numeric, me boolean)
language sql stable security definer set search_path = public as $$
  select m.challenge_id, m.alias, m.progress, m.user_id = auth.uid()
  from challenge_members m
  where m.challenge_id = any(p_ids[1:50]) and public.is_challenge_member(m.challenge_id)
  order by m.progress desc
$$;
revoke all on function public.challenge_board(uuid[]) from public, anon;
grant execute on function public.challenge_board(uuid[]) to authenticated;

-- Fehlversuche beim Beitritt
create table if not exists public.challenge_join_fails (
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now()
);
create index if not exists challenge_join_fails_u on public.challenge_join_fails (user_id, at);
alter table public.challenge_join_fails enable row level security;
-- keine Policies: nur die Funktion (security definer) schreibt und liest

create or replace function public.join_challenge(p_code text, p_alias text) returns uuid
language plpgsql security definer set search_path = public as $$
declare c uuid; n int;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  select count(*) into n from challenge_join_fails where user_id = auth.uid() and at > now() - interval '1 hour';
  if n >= 10 then raise exception 'rate_limit'; end if;
  select id into c from challenges where code = upper(p_code);
  if c is null then
    insert into challenge_join_fails(user_id) values (auth.uid());
    delete from challenge_join_fails where at < now() - interval '1 day';
    return null;
  end if;
  insert into challenge_members(challenge_id, user_id, alias)
    values (c, auth.uid(), left(coalesce(nullif(trim(p_alias), ''), 'Athlet'), 24))
    on conflict (challenge_id, user_id) do nothing;
  return c;
end $$;
revoke all on function public.join_challenge(text, text) from public, anon;
grant execute on function public.join_challenge(text, text) to authenticated;

-- R15: Athlet löst sich selbst vom Coach (Widerruf der Datenfreigabe). Coach verliert sofort den Zugriff (RLS über coach_id).
create or replace function public.leave_coach() returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  update profiles set coach_id = null where id = auth.uid();
  delete from plan_requests where user_id = auth.uid();
  return true;
end $$;
revoke all on function public.leave_coach() from public, anon;
grant execute on function public.leave_coach() to authenticated;
