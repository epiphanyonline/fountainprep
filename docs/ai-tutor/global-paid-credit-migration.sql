-- Separate test/live AI wallets. No modification of lesson bookings, payments,
-- existing academy entitlements, or administrator trial credits.
create table public.fountain_global_wallets (
  user_id uuid not null, -- verified auth ID; retain financial records without blocking account deletion
  environment text not null check(environment in ('test','live')),
  free_remaining integer not null default 10 check(free_remaining between 0 and 10),
  paid_remaining integer not null default 0 check(paid_remaining>=0),
  review_required boolean not null default false,
  created_at timestamptz not null default now(),
  primary key(user_id,environment)
);
create table public.fountain_global_credit_orders (
  id uuid primary key,
  user_id uuid not null,
  environment text not null,
  pack text not null,
  credits integer not null,
  amount_pence integer not null,
  currency text not null default 'gbp' check(currency='gbp'),
  status text not null default 'pending' check(status in ('pending','paid','expired','review')),
  stripe_session_id text unique,
  stripe_intent_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  foreign key(user_id,environment) references public.fountain_global_wallets(user_id,environment) on delete restrict,
  check((pack='starter' and credits=20 and amount_pence=299) or (pack='plus' and credits=60 and amount_pence=699) or (pack='max' and credits=150 and amount_pence=1499))
);
create index fountain_global_credit_orders_owner on public.fountain_global_credit_orders(user_id,environment,created_at desc);
create table public.fountain_global_credit_debits (
  id uuid primary key,
  user_id uuid not null,
  environment text not null,
  feature text not null check(feature in ('text','deep','voice')),
  free_cost integer not null check(free_cost between 0 and 2),
  paid_cost integer not null check(paid_cost between 0 and 2),
  status text not null default 'reserved' check(status in ('reserved','consumed','released')),
  created_at timestamptz not null default now(),
  settled_at timestamptz,
  foreign key(user_id,environment) references public.fountain_global_wallets(user_id,environment) on delete restrict,
  check(free_cost+paid_cost=case when feature='text' then 1 else 2 end)
);
create index fountain_global_credit_debits_daily on public.fountain_global_credit_debits(environment,created_at);
create index fountain_global_credit_debits_owner on public.fountain_global_credit_debits(user_id,environment,created_at desc);
alter table public.fountain_global_wallets enable row level security;
alter table public.fountain_global_credit_orders enable row level security;
alter table public.fountain_global_credit_debits enable row level security;
revoke all on public.fountain_global_wallets,public.fountain_global_credit_orders,public.fountain_global_credit_debits from public,anon,authenticated;
grant select,insert,update on public.fountain_global_wallets,public.fountain_global_credit_orders,public.fountain_global_credit_debits to service_role;

-- A one-time free grant, not a recurring daily grant.
create function public.fountain_global_init_wallet(p_user_id uuid,p_environment text)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if p_user_id is null or p_environment is null or p_environment not in ('test','live') then return false; end if;
 insert into public.fountain_global_wallets(user_id,environment) values(p_user_id,p_environment) on conflict do nothing;
 return true;
end;
$$;
create function public.fountain_global_reserve_credit(p_user_id uuid,p_environment text,p_id uuid,p_feature text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare
 w public.fountain_global_wallets%rowtype;
 cost integer;
 f integer;
 day_start timestamptz:=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
 month_start timestamptz:=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC';
 free_reserved integer;
begin
 if p_user_id is null or p_id is null or p_environment is null or p_environment not in ('test','live') or p_feature is null or p_feature not in ('text','deep','voice') then return false; end if;
 cost:=case when p_feature='text' then 1 else 2 end;
 -- Count all attempts, even refunds, to cap provider expenditure. Serialize the rolling grant/debit limits.
 perform pg_catalog.pg_advisory_xact_lock(617231,case when p_environment='live' then 1 else 2 end);
 if not public.fountain_global_init_wallet(p_user_id,p_environment) then return false; end if;
 select * into w from public.fountain_global_wallets where user_id=p_user_id and environment=p_environment for update;
 if w.review_required then return false; end if;
 if exists(select 1 from public.fountain_global_credit_debits where id=p_id) then return false; end if;
 if (select count(*) from public.fountain_global_credit_debits where environment=p_environment and created_at>=day_start)>=(case when p_environment='test' then 10 else 100 end) then return false; end if;
 if (select count(*) from public.fountain_global_credit_debits where environment=p_environment and user_id=p_user_id and created_at>=day_start)>=(case when p_environment='test' then 10 else 50 end) then return false; end if;
 if (select count(*) from public.fountain_global_credit_debits where environment=p_environment and created_at>=month_start)>=(case when p_environment='test' then 30 else 1500 end) then return false; end if;
 select coalesce(sum(free_cost),0) into free_reserved from public.fountain_global_credit_debits where environment=p_environment and created_at>=month_start;
 f:=least(w.free_remaining,cost,greatest(0,150-free_reserved));
 if w.paid_remaining<cost-f then return false; end if;
 update public.fountain_global_wallets set free_remaining=free_remaining-f,paid_remaining=paid_remaining-(cost-f) where user_id=p_user_id and environment=p_environment;
 insert into public.fountain_global_credit_debits(id,user_id,environment,feature,free_cost,paid_cost) values(p_id,p_user_id,p_environment,p_feature,f,cost-f);
 return true;
end;
$$;
create function public.fountain_global_settle_credit(p_user_id uuid,p_environment text,p_id uuid,p_delivered boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
declare d public.fountain_global_credit_debits%rowtype;
begin
 if p_delivered is null then return false; end if;
 select * into d from public.fountain_global_credit_debits where id=p_id and user_id=p_user_id and environment=p_environment for update;
 if not found then return false; end if;
 if d.status<>'reserved' then return d.status=case when p_delivered then 'consumed' else 'released' end; end if;
 if not p_delivered then
  update public.fountain_global_wallets set free_remaining=free_remaining+d.free_cost,paid_remaining=paid_remaining+d.paid_cost where user_id=d.user_id and environment=d.environment;
 end if;
 update public.fountain_global_credit_debits set status=case when p_delivered then 'consumed' else 'released' end,settled_at=now() where id=p_id;
 return true;
end;
$$;
-- Authoritative Stripe confirmation; same transaction for order and wallet.
create function public.fountain_global_fulfil_credit_order(p_id uuid,p_environment text,p_user_id uuid,p_session text,p_intent text,p_amount integer,p_currency text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare o public.fountain_global_credit_orders%rowtype;
begin
 if p_session is null or p_intent is null or p_amount is null or p_currency is null then return false; end if;
 select * into o from public.fountain_global_credit_orders where id=p_id and environment=p_environment and user_id=p_user_id for update;
 if not found then return false; end if;
 if o.stripe_session_id is distinct from p_session or o.amount_pence<>p_amount or o.currency<>p_currency then return false; end if;
 if o.status='paid' then return o.stripe_intent_id=p_intent; end if;
 if o.status<>'pending' then return false; end if;
 update public.fountain_global_credit_orders set status='paid',stripe_intent_id=p_intent,paid_at=now() where id=o.id;
 update public.fountain_global_wallets set paid_remaining=paid_remaining+o.credits where user_id=o.user_id and environment=o.environment;
 return true;
end;
$$;
-- Refund/chargeback freezes AI spending until finance staff reconcile the order.
-- No balance from an unverified or reversed charge is automatically reusable.
create function public.fountain_global_review_credit_order(p_intent text,p_environment text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare o public.fountain_global_credit_orders%rowtype;
begin
 select * into o from public.fountain_global_credit_orders where stripe_intent_id=p_intent and environment=p_environment for update;
 if not found then return false; end if;
 update public.fountain_global_credit_orders set status='review' where id=o.id;
 update public.fountain_global_wallets set review_required=true where user_id=o.user_id and environment=o.environment;
 return true;
end;
$$;
revoke all on function public.fountain_global_init_wallet(uuid,text),public.fountain_global_reserve_credit(uuid,text,uuid,text),public.fountain_global_settle_credit(uuid,text,uuid,boolean),public.fountain_global_fulfil_credit_order(uuid,text,uuid,text,text,integer,text),public.fountain_global_review_credit_order(text,text) from public,anon,authenticated;
grant execute on function public.fountain_global_init_wallet(uuid,text),public.fountain_global_reserve_credit(uuid,text,uuid,text),public.fountain_global_settle_credit(uuid,text,uuid,boolean),public.fountain_global_fulfil_credit_order(uuid,text,uuid,text,text,integer,text),public.fountain_global_review_credit_order(text,text) to service_role;
