-- Global workspace only. Adult/parent acknowledgement is separate from
-- existing tutoring accounts, bookings, progress and payments.
create table public.fountain_global_release_acknowledgements (
 user_id uuid not null references auth.users(id) on delete cascade,
 environment text not null check(environment in ('test','live')),
 version text not null check(length(version) between 1 and 80),
 acknowledged_at timestamptz not null default now(),
 primary key(user_id,environment,version)
);
alter table public.fountain_global_release_acknowledgements enable row level security;
revoke all on public.fountain_global_release_acknowledgements from public,anon,authenticated;
grant select,insert on public.fountain_global_release_acknowledgements to service_role;

-- Same limits and UTC windows as the atomic reserve RPC. The API can explain
-- availability and refuse new purchases if shared daily/monthly capacity is gone.
-- Only the server reads these aggregate counts.
create function public.fountain_global_capacity(p_user_id uuid,p_environment text)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
 daily_limit integer;
 personal_limit integer;
 monthly_limit integer;
 shared_daily integer;
 personal_daily integer;
 monthly_used integer;
 starter_used integer;
 day_start timestamptz:=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
 month_start timestamptz:=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC';
begin
 if p_user_id is null or p_environment is null or p_environment not in ('test','live') then return null; end if;
 daily_limit:=case when p_environment='test' then 10 else 100 end;
 personal_limit:=case when p_environment='test' then 10 else 50 end;
 monthly_limit:=case when p_environment='test' then 30 else 1500 end;
 select count(*) filter(where created_at>=day_start),
        count(*) filter(where created_at>=day_start and user_id=p_user_id),
        count(*),coalesce(sum(free_cost),0)
 into shared_daily,personal_daily,monthly_used,starter_used
 from public.fountain_global_credit_debits where environment=p_environment and created_at>=month_start;
 return jsonb_build_object(
   'dailyRequests',personal_limit,'used',personal_daily,
   'personalRemaining',greatest(0,personal_limit-personal_daily),
   'sharedDailyRemaining',greatest(0,daily_limit-shared_daily),
   'sharedMonthlyRemaining',greatest(0,monthly_limit-monthly_used),
   'starterPoolRemaining',greatest(0,150-starter_used)
 );
end;
$$;
revoke all on function public.fountain_global_capacity(uuid,text) from public,anon,authenticated;
grant execute on function public.fountain_global_capacity(uuid,text) to service_role;

-- Record the exact version disclosed and accepted when each new Checkout is created.
-- Previously completed test orders remain valid; do not rewrite historic records.
alter table public.fountain_global_credit_orders
  add column purchase_terms_version text,
  add column purchase_terms_accepted_at timestamptz,
  add constraint fountain_global_credit_purchase_terms_pair check(
   (purchase_terms_version is null and purchase_terms_accepted_at is null) or
   (purchase_terms_version is not null and length(purchase_terms_version) between 1 and 80 and purchase_terms_accepted_at is not null)
  );
