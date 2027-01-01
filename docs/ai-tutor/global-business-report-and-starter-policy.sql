-- Remove the shared live starter pool without changing the individual 10-credit wallet,
-- paid credits, test pool, existing request safety limits, or booking/tutoring data.
CREATE OR REPLACE FUNCTION public.fountain_global_reserve_credit(p_user_id uuid, p_environment text, p_id uuid, p_feature text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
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
 -- Live starter allowance is per wallet, not a shared monthly pool.
 f:=case when p_environment='live' then least(w.free_remaining,cost) else least(w.free_remaining,cost,greatest(0,150-free_reserved)) end;
 if w.paid_remaining<cost-f then return false; end if;
 update public.fountain_global_wallets set free_remaining=free_remaining-f,paid_remaining=paid_remaining-(cost-f) where user_id=p_user_id and environment=p_environment;
 insert into public.fountain_global_credit_debits(id,user_id,environment,feature,free_cost,paid_cost) values(p_id,p_user_id,p_environment,p_feature,f,cost-f);
 return true;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.fountain_global_capacity(p_user_id uuid, p_environment text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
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
   -- Keep the existing numeric client contract; live receives its own wallet balance.
   'starterPoolRemaining',case when p_environment='live' then coalesce((select free_remaining from public.fountain_global_wallets where user_id=p_user_id and environment=p_environment),10) else greatest(0,150-starter_used) end
 );
end;
$function$
;
revoke all on function public.fountain_global_reserve_credit(uuid,text,uuid,text) from public,anon,authenticated;
grant execute on function public.fountain_global_reserve_credit(uuid,text,uuid,text) to service_role;
revoke all on function public.fountain_global_capacity(uuid,text) from public,anon,authenticated;
grant execute on function public.fountain_global_capacity(uuid,text) to service_role;

-- Exact server-side aggregates; only service_role can call these RPCs.
create or replace function public.fountain_global_business_report(p_environment text)
returns jsonb language sql stable security invoker set search_path='' as $$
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
   select case when gateway_model='fountain-kids-guided' then 'kids_lesson' else feature end feature,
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
$$;
revoke all on function public.fountain_global_business_report(text) from public,anon,authenticated;
grant execute on function public.fountain_global_business_report(text) to service_role;

create or replace function public.fountain_customer_service_report()
returns jsonb language sql stable security invoker set search_path='' as $$
 with tickets as (
   select t.*,r.first_reply
   from public.support_threads t
   left join lateral (
     select min(m.created_at) as first_reply from public.support_messages m
     where m.thread_id=t.id and m.sender_role='ADMIN' and m.created_at>=t.created_at
   ) r on true
 ), categories as (
   select coalesce(category,'Uncategorized') category,count(*) tickets,
      count(*) filter(where status not in ('resolved','closed')) outstanding
   from tickets group by 1
 ), events as (
   select kind,state,count(*) event_count from public.support_ai_events group by kind,state
 )
 select jsonb_build_object(
   'tickets',(select count(*) from tickets),
   'newTickets30d',(select count(*) from tickets where created_at>=now()-interval '30 days'),
   'resolved',(select count(*) from tickets where status in ('resolved','closed')),
   'outstanding',(select count(*) from tickets where status not in ('resolved','closed')),
   'open',(select count(*) from tickets where status='open'),
   'pending',(select count(*) from tickets where status='pending'),
   'unread',(select count(*) from tickets where admin_read is not true),
   'highPriority',(select count(*) from tickets where priority='high' and status not in ('resolved','closed')),
   'awaitingFirstReply',(select count(*) from tickets where first_reply is null and status not in ('resolved','closed')),
   'overdueFirstReply',(select count(*) from tickets where first_reply is null and status not in ('resolved','closed') and created_at < now()-interval '24 hours'),
   'repliedTickets',(select count(*) from tickets where first_reply is not null),
   'avgFirstReplyHours',(select round(avg(extract(epoch from (first_reply-created_at))/3600),2) from tickets where first_reply is not null),
   'faqAnswers',(select count(*) from public.support_ai_events where kind='faq' and state='answered'),
   'aiAnswers',(select count(*) from public.support_ai_events where kind='ai' and state='answered'),
   'handoffs',(select count(*) from public.support_ai_events where kind='handoff'),
   'supportEvents',coalesce((select jsonb_agg(to_jsonb(e) order by event_count desc) from events e),'[]'::jsonb),
   'categories',coalesce((select jsonb_agg(to_jsonb(c) order by tickets desc) from categories c),'[]'::jsonb),
   'recentOutstanding',coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at) from (
     select ticket_number,category,status,priority,created_at,updated_at,admin_read,first_reply
     from tickets where status not in ('resolved','closed')
     order by (priority='high') desc,created_at limit 10
   ) r),'[]'::jsonb)
 );
$$;
revoke all on function public.fountain_customer_service_report() from public,anon,authenticated;
grant execute on function public.fountain_customer_service_report() to service_role;
