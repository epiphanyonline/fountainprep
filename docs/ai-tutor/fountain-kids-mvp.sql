-- Additive entitlement table. Existing wallet reserve/settle functions remain unchanged.
-- Only a verified parent or allowlisted admin, via the server, may call the function.
create table public.fountain_kids_unlocks (
 user_id uuid not null,
 environment text not null check(environment in ('test','live')),
 lesson_id text not null check(lesson_id ~ '^(reading|maths)-([1-9]|10)$'),
 debit_id uuid not null unique references public.fountain_global_credit_debits(id) on delete restrict,
 created_at timestamptz not null default now(),
 primary key(user_id,environment,lesson_id),
 foreign key(user_id,environment) references public.fountain_global_wallets(user_id,environment) on delete restrict
);
alter table public.fountain_kids_unlocks enable row level security;
revoke all on public.fountain_kids_unlocks from public,anon,authenticated;
grant select,insert on public.fountain_kids_unlocks to service_role;
create function public.fountain_kids_unlock_lesson(p_user_id uuid,p_environment text,p_lesson_id text,p_debit_id uuid)
returns text language plpgsql security invoker set search_path='' as $$
begin
 if p_user_id is null or p_debit_id is null or p_environment is null or p_environment not in ('test','live') or p_lesson_id is null or p_lesson_id !~ '^(reading|maths)-([1-9]|10)$' then
  return 'invalid';
 end if;
 -- Follow the existing wallet lock order, including concurrent AI reservations.
 perform pg_catalog.pg_advisory_xact_lock(617231,case when p_environment='live' then 1 else 2 end);
 if exists(select 1 from public.fountain_kids_unlocks where user_id=p_user_id and environment=p_environment and lesson_id=p_lesson_id) then return 'already_unlocked'; end if;
 if not public.fountain_global_reserve_credit(p_user_id,p_environment,p_debit_id,'text') then return 'unavailable'; end if;
 insert into public.fountain_kids_unlocks(user_id,environment,lesson_id,debit_id) values(p_user_id,p_environment,p_lesson_id,p_debit_id);
 if not public.fountain_global_settle_credit(p_user_id,p_environment,p_debit_id,true) then raise exception 'Unable to settle lesson debit'; end if;
 -- Guided content invokes no AI provider; no fabricated gateway usage or token counts.
 update public.fountain_global_credit_debits set gateway_model='fountain-kids-guided',gateway_cost_usd=0 where id=p_debit_id and user_id=p_user_id and environment=p_environment;
 return 'unlocked';
end;
$$;
revoke all on function public.fountain_kids_unlock_lesson(uuid,text,text,uuid) from public,anon,authenticated;
grant execute on function public.fountain_kids_unlock_lesson(uuid,text,text,uuid) to service_role;
