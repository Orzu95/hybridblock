-- Challenges (Teilnahme per Code) und freiwillige Bestenliste nach Lift
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  code text unique not null check (code ~ '^[A-Z0-9]{6}$'),
  title text not null check (char_length(title) between 2 and 60),
  kind text not null check (kind in ('workouts','minutes','steps','sets')),
  tiers int[] not null check (array_length(tiers,1) = 5),
  start_date date not null,
  end_date date not null check (end_date >= start_date and end_date - start_date <= 120),
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.challenge_members (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  alias text not null check (char_length(alias) between 2 and 24),
  progress numeric not null default 0 check (progress >= 0 and progress <= 10000000),
  updated_at timestamptz not null default now(),
  primary key (challenge_id, user_id)
);
alter table public.challenges enable row level security;
alter table public.challenge_members enable row level security;

create or replace function public.is_challenge_member(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from challenge_members m where m.challenge_id = c and m.user_id = auth.uid())
$$;
revoke all on function public.is_challenge_member(uuid) from public, anon;
grant execute on function public.is_challenge_member(uuid) to authenticated;

create policy ch_sel on public.challenges for select to authenticated using (created_by = auth.uid() or public.is_challenge_member(id));
create policy ch_ins on public.challenges for insert to authenticated with check (created_by = auth.uid());
create policy ch_del on public.challenges for delete to authenticated using (created_by = auth.uid());
create policy chm_sel on public.challenge_members for select to authenticated using (public.is_challenge_member(challenge_id));
create policy chm_ins on public.challenge_members for insert to authenticated with check (user_id = auth.uid());
create policy chm_upd on public.challenge_members for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy chm_del on public.challenge_members for delete to authenticated using (user_id = auth.uid());

-- Beitritt per Code (Challenge ist für Nicht-Mitglieder unsichtbar)
create or replace function public.join_challenge(p_code text, p_alias text) returns uuid
language plpgsql security definer set search_path = public as $$
declare c uuid;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  select id into c from challenges where code = upper(p_code);
  if c is null then return null; end if;
  insert into challenge_members(challenge_id, user_id, alias) values (c, auth.uid(), left(p_alias, 24))
    on conflict (challenge_id, user_id) do nothing;
  return c;
end $$;
revoke all on function public.join_challenge(text, text) from public, anon;
grant execute on function public.join_challenge(text, text) to authenticated;

create table if not exists public.lift_board (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lift text not null check (lift in ('squat','bench','dl','ohp','fs','trap')),
  e1rm numeric not null check (e1rm between 5 and 500),
  bw numeric not null check (bw between 30 and 250),
  sex text check (sex in ('m','f')),
  age_group text check (age_group in ('u20','20-29','30-39','40-49','50-59','60+')),
  alias text not null check (char_length(alias) between 2 and 24),
  updated_at timestamptz not null default now(),
  primary key (user_id, lift),
  check (e1rm / bw <= 4.5)
);
alter table public.lift_board enable row level security;
create policy lb_sel on public.lift_board for select to authenticated using (true);
create policy lb_ins on public.lift_board for insert to authenticated with check (user_id = auth.uid());
create policy lb_upd on public.lift_board for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy lb_del on public.lift_board for delete to authenticated using (user_id = auth.uid());
create index if not exists lift_board_lift on public.lift_board (lift, e1rm desc);
