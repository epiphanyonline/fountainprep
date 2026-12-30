-- Additive reconciliation of separately sold AI learning credits.
-- A signed reversal first freezes the wallet. Finance confirms the FULL Stripe refund
-- externally, then invokes the restricted RPC for unused credits. Partial refunds,
-- disputes and consumed credits remain on review for individual resolution.
alter table public.fountain_global_credit_orders
 add column refund_reconciled_at timestamptz,
 add column refund_amount_pence integer,
 drop constraint fountain_global_credit_orders_status_check,
 add constraint fountain_global_credit_orders_status_check check(status in ('pending','paid','expired','review','refunded')),
 add constraint fountain_global_credit_orders_refund_check check(
  (status='refunded' and refund_reconciled_at is not null and refund_amount_pence is not null and refund_amount_pence=amount_pence)
  or (status<>'refunded' and refund_reconciled_at is null and refund_amount_pence is null)
 );

create or replace function public.fountain_global_review_credit_intent(
 p_id uuid,p_user_id uuid,p_environment text,p_intent text,p_amount integer,p_currency text
)
returns boolean language plpgsql security invoker set search_path='' as $$
declare o public.fountain_global_credit_orders%rowtype;
begin
 if p_id is null or p_user_id is null or p_environment not in ('test','live') or
    p_intent is null or p_intent not like 'pi_%' or p_amount is null or p_currency is distinct from 'gbp' then return false; end if;
 select * into o from public.fountain_global_credit_orders
  where id=p_id and user_id=p_user_id and environment=p_environment for update;
 if not found then return false; end if;
 if o.amount_pence<>p_amount or o.currency<>p_currency or
    (o.stripe_intent_id is not null and o.stripe_intent_id<>p_intent) then return false; end if;
 -- Full refunds already reconciled by finance must not be reopened by Stripe retries.
 if o.status='refunded' then return true; end if;
 update public.fountain_global_credit_orders set status='review',stripe_intent_id=p_intent where id=o.id;
 update public.fountain_global_wallets set review_required=true where user_id=o.user_id and environment=o.environment;
 return true;
end;
$$;
create or replace function public.fountain_global_review_credit_order(p_intent text,p_environment text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare o public.fountain_global_credit_orders%rowtype;
begin
 select * into o from public.fountain_global_credit_orders where stripe_intent_id=p_intent and environment=p_environment for update;
 if not found then return false; end if;
 if o.status='refunded' then return true; end if;
 update public.fountain_global_credit_orders set status='review' where id=o.id;
 update public.fountain_global_wallets set review_required=true where user_id=o.user_id and environment=o.environment;
 return true;
end;
$$;

create function public.fountain_global_reconcile_full_credit_refund(p_order uuid,p_environment text,p_verified_refund_pence integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare o public.fountain_global_credit_orders%rowtype;
        w public.fountain_global_wallets%rowtype;
begin
 if p_order is null or p_environment not in ('test','live') or p_verified_refund_pence is null or p_verified_refund_pence<=0 then return false; end if;
 select * into o from public.fountain_global_credit_orders where id=p_order and environment=p_environment for update;
 if not found or o.amount_pence<>p_verified_refund_pence or o.stripe_intent_id is null or o.paid_at is null then return false; end if;
 if o.status='refunded' then return o.refund_amount_pence=p_verified_refund_pence; end if;
 if o.status<>'review' then return false; end if;
 select * into w from public.fountain_global_wallets where user_id=o.user_id and environment=o.environment for update;
 if not found or not w.review_required or w.paid_remaining<o.credits then return false; end if;
 if exists(select 1 from public.fountain_global_credit_debits d where d.user_id=o.user_id and d.environment=o.environment and d.paid_cost>0 and (d.status='reserved' or (d.status='consumed' and d.created_at>=o.paid_at))) then return false; end if;
 update public.fountain_global_credit_orders set status='refunded',refund_amount_pence=p_verified_refund_pence,refund_reconciled_at=now() where id=o.id;
 update public.fountain_global_wallets set paid_remaining=paid_remaining-o.credits,
  review_required=exists(select 1 from public.fountain_global_credit_orders r where r.user_id=o.user_id and r.environment=o.environment and r.status='review')
  where user_id=o.user_id and environment=o.environment;
 return true;
end;
$$;
revoke all on function public.fountain_global_reconcile_full_credit_refund(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.fountain_global_reconcile_full_credit_refund(uuid,text,integer) to service_role;
-- Preserve the existing restricted privileges on the replacement functions.
revoke all on function public.fountain_global_review_credit_intent(uuid,uuid,text,text,integer,text),public.fountain_global_review_credit_order(text,text) from public,anon,authenticated;
grant execute on function public.fountain_global_review_credit_intent(uuid,uuid,text,text,integer,text),public.fountain_global_review_credit_order(text,text) to service_role;

create or replace function public.fountain_global_profitability(p_environment text)
returns jsonb language sql stable security invoker set search_path='' as $$
 select case when p_environment in ('test','live') then jsonb_build_object(
 'grossPence',(select coalesce(sum(amount_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status='paid'),
 'paidOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='paid'),
 'paidCreditsSold',(select coalesce(sum(credits),0) from public.fountain_global_credit_orders where environment=p_environment and status='paid'),
 'reviewPence',(select coalesce(sum(amount_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status='review'),
 'refundedPence',(select coalesce(sum(refund_amount_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status='refunded'),
 'refundedOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='refunded'),
 'reviewOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='review'),
 'pendingOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='pending'),
 'knownFeesPence',(select coalesce(sum(stripe_fee_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status in ('paid','review','refunded')),
 'unknownFeeOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status in ('paid','review','refunded') and stripe_fee_pence is null),
 'unknownFeeGrossPence',(select coalesce(sum(amount_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status in ('paid','review','refunded') and stripe_fee_pence is null),
 'wallets',(select count(*) from public.fountain_global_wallets where environment=p_environment),
 'paidOutstanding',(select coalesce(sum(paid_remaining),0) from public.fountain_global_wallets where environment=p_environment),
 'freeOutstanding',(select coalesce(sum(free_remaining),0) from public.fountain_global_wallets where environment=p_environment),
 'attempts',(select count(*) from public.fountain_global_credit_debits where environment=p_environment),
 'freeUsed',(select coalesce(sum(free_cost),0) from public.fountain_global_credit_debits where environment=p_environment and status='consumed'),
 'paidUsed',(select coalesce(sum(paid_cost),0) from public.fountain_global_credit_debits where environment=p_environment and status='consumed'),
 'releases',(select count(*) from public.fountain_global_credit_debits where environment=p_environment and status='released'),
 'reservations',(select count(*) from public.fountain_global_credit_debits where environment=p_environment and status='reserved'),
 'knownCostUsd',(select coalesce(sum(gateway_cost_usd),0) from public.fountain_global_credit_debits where environment=p_environment),
 'unknownCostAttempts',(select count(*) from public.fountain_global_credit_debits where environment=p_environment and gateway_cost_usd is null),
 'unknownCostCredits',(select coalesce(sum(free_cost+paid_cost),0) from public.fountain_global_credit_debits where environment=p_environment and gateway_cost_usd is null),
 'inputTokens',(select coalesce(sum(gateway_input_tokens),0) from public.fountain_global_credit_debits where environment=p_environment),
 'outputTokens',(select coalesce(sum(gateway_output_tokens),0) from public.fountain_global_credit_debits where environment=p_environment),
 'todayAttempts',(select count(*) from public.fountain_global_credit_debits where environment=p_environment and created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC'),
 'monthAttempts',(select count(*) from public.fountain_global_credit_debits where environment=p_environment and created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC'),
 'monthStarter',(select coalesce(sum(free_cost),0) from public.fountain_global_credit_debits where environment=p_environment and created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC')
 ) else null end;
$$;
revoke all on function public.fountain_global_profitability(text) from public,anon,authenticated;
grant execute on function public.fountain_global_profitability(text) to service_role;
