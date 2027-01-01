-- Additive, service-only lesson entitlements. No change to live bookings, existing wallets or Stripe.
create table if not exists public.fountain_language_unlocks (
 user_id uuid not null,
 environment text not null check(environment in ('test','live')),
 language text not null check(language in ('spanish','mandarin','yoruba','igbo','hausa','french')),
 lesson_id text not null check(length(lesson_id) between 1 and 160),
 debit_id uuid not null unique references public.fountain_global_credit_debits(id) on delete restrict,
 created_at timestamptz not null default now(),
 primary key(user_id,environment,language,lesson_id),
 foreign key(user_id,environment) references public.fountain_global_wallets(user_id,environment) on delete restrict
);
alter table public.fountain_language_unlocks enable row level security;
revoke all on table public.fountain_language_unlocks from public,anon,authenticated;
grant select,insert on table public.fountain_language_unlocks to service_role;

create or replace function public.fountain_language_unlock_lesson(p_user_id uuid,p_environment text,p_language text,p_lesson_id text,p_debit_id uuid)
returns text language plpgsql security invoker set search_path='' as $$
begin
 if p_user_id is null or p_debit_id is null or p_environment is null or p_environment not in ('test','live')
    or p_language is null or p_language not in ('spanish','mandarin','yoruba','igbo','hausa','french')
    or p_lesson_id is null or length(p_lesson_id) not between 1 and 160 then return 'invalid'; end if;
 -- Same transaction lock and wallet reservation as Fountain Kids, protecting concurrent unlocks.
 perform pg_catalog.pg_advisory_xact_lock(617231,case when p_environment='live' then 1 else 2 end);
 if exists(select 1 from public.fountain_language_unlocks where user_id=p_user_id and environment=p_environment and language=p_language and lesson_id=p_lesson_id) then return 'already_unlocked'; end if;
 if not public.fountain_global_reserve_credit(p_user_id,p_environment,p_debit_id,'text') then return 'unavailable'; end if;
 insert into public.fountain_language_unlocks(user_id,environment,language,lesson_id,debit_id) values(p_user_id,p_environment,p_language,p_lesson_id,p_debit_id);
 if not public.fountain_global_settle_credit(p_user_id,p_environment,p_debit_id,true) then raise exception 'Unable to settle language lesson debit'; end if;
 -- One credit for authored content; zero incremental AI provider cost, no synthetic token counts.
 update public.fountain_global_credit_debits set gateway_model='fountain-language-guided',gateway_cost_usd=0 where id=p_debit_id and user_id=p_user_id and environment=p_environment;
 return 'unlocked';
end;
$$;
revoke execute on function public.fountain_language_unlock_lesson(uuid,text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.fountain_language_unlock_lesson(uuid,text,text,text,uuid) to service_role;

-- Preserve existing business report; distinguish paid language unlocks from AI requests.
CREATE OR REPLACE FUNCTION public.fountain_global_business_report(p_environment text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 with wallets as (
   select w.*,p.role::text role from public.fountain_global_wallets w
   left join public.user_profiles p on p.id=w.user_id where w.environment=p_environment
 ), customers as (
   select * from wallets where role is not null and role <> 'ADMIN'
 ), orders as (
   select o.*,w.role,p.full_name,p.email from public.fountain_global_credit_orders o
   join wallets w on w.user_id=o.user_id
   left join public.user_profiles p on p.id=o.user_id
   where o.environment=p_environment
 ), customer_orders as (
   select * from orders where role is not null and role <> 'ADMIN'
 ), activity as (
   select d.*,w.role from public.fountain_global_credit_debits d
   join wallets w on w.user_id=d.user_id where d.environment=p_environment
 ), categories as (
   select case when gateway_model='fountain-kids-guided' then 'kids_lesson' when gateway_model='fountain-language-guided' then 'language_lesson' else feature end feature,
     count(*) requests, sum(free_cost+paid_cost) credits,
     count(distinct user_id) learners
   from activity where status='consumed' and role is not null and role <> 'ADMIN'
   group by 1
 )
 select case when p_environment in ('live','test') then jsonb_build_object(
   'customerWallets',(select count(*) from customers),
   'adminWallets',(select count(*) from wallets where role='ADMIN'),
   'unclassifiedWallets',(select count(*) from wallets where role is null),
   'newCustomerWallets30d',(select count(*) from customers where created_at>=now()-interval '30 days'),
   'activeCustomers30d',(select count(distinct user_id) from activity where role is not null and role <> 'ADMIN' and status='consumed' and created_at>=now()-interval '30 days'),
   'exhaustedStarter',(select count(*) from customers where free_remaining=0),
   'outOfCredits',(select count(*) from customers where free_remaining=0 and paid_remaining=0),
   'payingCustomers',(select count(distinct user_id) from customer_orders where status='paid'),
   'checkoutCustomers',(select count(distinct user_id) from customer_orders where stripe_session_id is not null),
   'checkoutOrders',(select count(*) from customer_orders where stripe_session_id is not null),
   'customerPaidOrders',(select count(*) from customer_orders where status='paid'),
   'customerPendingOrders',(select count(*) from customer_orders where status='pending'),
   'customerExpiredOrders',(select count(*) from customer_orders where status='expired'),
   'customerRefundedOrders',(select count(*) from customer_orders where status='refunded'),
   'customerReviewOrders',(select count(*) from customer_orders where status='review'),
   'adminOrders',(select count(*) from orders where role='ADMIN'),
   'allExpiredOrders',(select count(*) from orders where status='expired'),
   'allCheckoutOrders',(select count(*) from orders where stripe_session_id is not null),
   'allRefundedOrders',(select count(*) from orders where status='refunded'),
   'customerUsage',coalesce((select jsonb_agg(to_jsonb(c) order by credits desc) from categories c),'[]'::jsonb),
   'recentOrders',coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc) from (
       select id,full_name,email,role,pack,credits,amount_pence,currency,status,created_at,paid_at,
              stripe_session_id is not null as checkout_created
       from orders order by created_at desc,id desc limit 20
   ) r),'[]'::jsonb)
 ) else null end;
$function$
;
