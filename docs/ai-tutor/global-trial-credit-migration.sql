-- Isolated shared DAILY TRIAL credits; these are not purchased balances or money.
-- Keep existing quota RPC untouched. Both limits are reserved in one transaction.
create table public.fountain_global_trial_credit_days (
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null,
 granted integer not null check(granted between 0 and 10),
 remaining integer not null check(remaining between 0 and granted),
 primary key(user_id,day)
);
create table public.fountain_global_trial_credit_events (
 id uuid primary key,
 user_id uuid not null,
 day date not null,
 feature text not null check(feature in ('text','deep','voice')),
 cost integer not null check(cost in (1,2)),
 status text not null default 'reserved' check(status in ('reserved','consumed','released')),
 created_at timestamptz not null default now(),
 settled_at timestamptz,
 foreign key(user_id,day) references public.fountain_global_trial_credit_days(user_id,day) on delete cascade
);
create index fountain_global_credit_event_user_day_idx on public.fountain_global_trial_credit_events(user_id,day,created_at desc);
alter table public.fountain_global_trial_credit_days enable row level security;
alter table public.fountain_global_trial_credit_events enable row level security;
revoke all on public.fountain_global_trial_credit_days,public.fountain_global_trial_credit_events from public,anon,authenticated;
grant select,insert,update,delete on public.fountain_global_trial_credit_days,public.fountain_global_trial_credit_events to service_role;

create function public.fountain_global_reserve_trial_credit(p_user_id uuid,p_request_id uuid,p_feature text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare
 d date := (now() at time zone 'UTC')::date;
 cost integer;
 initial_balance integer;
 quota_feature text;
 balance integer;
begin
 if p_user_id is null or p_request_id is null or p_feature is null or p_feature not in ('text','deep','voice') then return false; end if;
 cost := case when p_feature='text' then 1 else 2 end;
 quota_feature := case when p_feature='voice' then 'voice' else 'text' end;
 -- Same UTC-day lock as the original usage reservation: serializes grant and debit.
 perform pg_catalog.pg_advisory_xact_lock(617230,d-date '2000-01-01');
 if exists(select 1 from public.fountain_global_trial_credit_events where id=p_request_id) then return false; end if;
 select greatest(0,10-coalesce((select used from public.ayo_pilot_usage where day=d and scope='user:'||p_user_id::text),0)) into initial_balance;
 insert into public.fountain_global_trial_credit_days(user_id,day,granted,remaining) values(p_user_id,d,initial_balance,initial_balance) on conflict do nothing;
 select remaining into balance from public.fountain_global_trial_credit_days where user_id=p_user_id and day=d for update;
 if balance<cost then return false; end if;
 if not public.ayo_reserve_pilot_usage(p_user_id,quota_feature) then return false; end if;
 update public.fountain_global_trial_credit_days set remaining=remaining-cost where user_id=p_user_id and day=d;
 insert into public.fountain_global_trial_credit_events(id,user_id,day,feature,cost) values(p_request_id,p_user_id,d,p_feature,cost);
 return true;
end;
$$;
create function public.fountain_global_settle_trial_credit(p_user_id uuid,p_request_id uuid,p_delivered boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
declare event_row public.fountain_global_trial_credit_events%rowtype;
begin
 if p_delivered is null then return false; end if;
 select * into event_row from public.fountain_global_trial_credit_events where id=p_request_id and user_id=p_user_id for update;
 if not found then return false; end if;
 if event_row.status!='reserved' then return event_row.status=case when p_delivered then 'consumed' else 'released' end; end if;
 if not p_delivered then
  update public.fountain_global_trial_credit_days set remaining=remaining+event_row.cost where user_id=p_user_id and day=event_row.day;
 end if;
 update public.fountain_global_trial_credit_events set status=case when p_delivered then 'consumed' else 'released' end,settled_at=now() where id=event_row.id;
 return true;
end;
$$;
revoke all on function public.fountain_global_reserve_trial_credit(uuid,uuid,text),public.fountain_global_settle_trial_credit(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.fountain_global_reserve_trial_credit(uuid,uuid,text),public.fountain_global_settle_trial_credit(uuid,uuid,boolean) to service_role;
