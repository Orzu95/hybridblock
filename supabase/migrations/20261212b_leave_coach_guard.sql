-- R15: guard_profile setzt coach_id für angemeldete Nutzer immer zurück. leave_coach() setzt ein Transaktions-Flag,
-- damit der Athlet seinen Coach (nur auf null) entfernen kann.
create or replace function public.guard_profile() returns trigger
language plpgsql as $$
begin
  if (select auth.role()) = 'authenticated' then
    new.role := old.role; new.username := old.username; new.id := old.id;
    if not (coalesce(current_setting('hb.leave_coach', true), '') = '1' and new.coach_id is null) then
      new.coach_id := old.coach_id;
    end if;
  end if;
  return new;
end $$;

create or replace function public.leave_coach() returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  perform set_config('hb.leave_coach', '1', true);
  update profiles set coach_id = null where id = auth.uid();
  perform set_config('hb.leave_coach', '', true);
  delete from plan_requests where user_id = auth.uid();
  return true;
end $$;
