-- N13: die letzten 5 Cloud-Stände je Nutzer aufbewahren (höchstens ein Stand alle 6 Stunden, bei Wiederherstellung immer).
create table if not exists public.user_state_hist (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  state jsonb not null,
  saved_at timestamptz not null default now(),
  state_at timestamptz,
  reason text not null default 'auto'
);
create index if not exists user_state_hist_user on public.user_state_hist(user_id, saved_at desc);
alter table public.user_state_hist enable row level security;
drop policy if exists hist_own_select on public.user_state_hist;
create policy hist_own_select on public.user_state_hist for select using (auth.uid() = user_id);
-- kein insert/update/delete für Clients: nur der Trigger schreibt

create or replace function public.user_state_keep_hist() returns trigger
language plpgsql security definer set search_path = public as $$
declare last_at timestamptz; restore boolean;
begin
  if old.state is null or old.state = new.state then return new; end if;
  restore := coalesce(new.state->'meta'->>'restoredAt', '') is distinct from coalesce(old.state->'meta'->>'restoredAt', '')
             and coalesce(new.state->'meta'->>'restoredAt', '') <> '';
  select max(saved_at) into last_at from user_state_hist where user_id = old.user_id;
  if restore or last_at is null or last_at < now() - interval '6 hours' then
    insert into user_state_hist(user_id, state, state_at, reason)
      values (old.user_id, old.state, old.updated_at, case when restore then 'restore' else 'auto' end);
    delete from user_state_hist h where h.user_id = old.user_id and h.id not in (
      select id from user_state_hist where user_id = old.user_id order by saved_at desc limit 5);
  end if;
  return new;
end $$;
revoke all on function public.user_state_keep_hist() from public, anon, authenticated;
drop trigger if exists user_state_hist_trg on public.user_state;
create trigger user_state_hist_trg before update on public.user_state for each row execute function public.user_state_keep_hist();
