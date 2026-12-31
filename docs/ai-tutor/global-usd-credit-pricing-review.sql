-- REVIEW / STAGING ONLY. Do not run in production until staging tests pass.
-- Verified against the live schema on 2026-12-31. No existing rows are modified.
-- Legacy amount_pence and refund_amount_pence columns represent ORIGINAL minor
-- units (pence for GBP, cents for USD); never sum currencies together.
-- Apply this transaction before deploying the USD code, and enable the USD
-- feature flag only after integration tests. Disable new USD purchases via
-- the flag for rollback; retain USD-capable settlement handling for existing orders.
begin;
alter table public.fountain_global_credit_orders
 add column settled_gbp_amount_pence integer check(settled_gbp_amount_pence>0),
 drop constraint fountain_global_credit_orders_currency_check,
 drop constraint fountain_global_credit_orders_check,
 add constraint fountain_global_credit_orders_currency_check check(currency in ('gbp','usd')),
 add constraint fountain_global_credit_orders_check check(
  (currency='gbp' and ((((pack = 'starter'::text) AND (amount_pence = 299) AND (credits =
CASE
    WHEN (purchase_terms_version = '2026-12-credit-purchase-v2'::text) THEN 40
    ELSE 20
END)) OR ((pack = 'plus'::text) AND (amount_pence = 699) AND (credits =
CASE
    WHEN (purchase_terms_version = '2026-12-credit-purchase-v2'::text) THEN 120
    ELSE 60
END)) OR ((pack = 'max'::text) AND (amount_pence = 1499) AND (credits =
CASE
    WHEN (purchase_terms_version = '2026-12-credit-purchase-v2'::text) THEN 300
    ELSE 150
END)))))
  or (currency='usd' and purchase_terms_version is not distinct from '2026-12-credit-purchase-v3-usd'
      and ((pack='starter' and credits=40 and amount_pence=399)
        or (pack='plus' and credits=120 and amount_pence=999)
        or (pack='max' and credits=300 and amount_pence=2199)))
 );
comment on column public.fountain_global_credit_orders.amount_pence is 'Original charge minor units: GBP pence or USD cents; currency is authoritative.';
comment on column public.fountain_global_credit_orders.refund_amount_pence is 'Original refund minor units in the order currency.';
comment on column public.fountain_global_credit_orders.settled_gbp_amount_pence is 'Actual gross GBP amount from Stripe GBP balance transaction; NULL means not reconciled for USD.';
-- The existing fulfilment RPC already validates the original amount and currency.
CREATE OR REPLACE FUNCTION public.fountain_global_review_credit_intent(p_id uuid, p_user_id uuid, p_environment text, p_intent text, p_amount integer, p_currency text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare o public.fountain_global_credit_orders%rowtype;
begin
 if p_id is null or p_user_id is null or p_environment not in ('test','live') or
    p_intent is null or p_intent not like 'pi_%' or p_amount is null or (p_currency is null or p_currency not in ('gbp','usd')) then return false; end if;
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
$function$
;
CREATE OR REPLACE FUNCTION public.fountain_global_reconcile_full_credit_refund_currency(p_order uuid, p_environment text, p_verified_refund_minor integer, p_currency text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare o public.fountain_global_credit_orders%rowtype;
        w public.fountain_global_wallets%rowtype;
begin
 if p_currency is null or p_currency not in ('gbp','usd') or p_order is null or p_environment not in ('test','live') or p_verified_refund_minor is null or p_verified_refund_minor<=0 then return false; end if;
 select * into o from public.fountain_global_credit_orders where id=p_order and environment=p_environment for update;
 if not found or o.currency<>p_currency or o.amount_pence<>p_verified_refund_minor or o.stripe_intent_id is null or o.paid_at is null then return false; end if;
 if o.status='refunded' then return o.refund_amount_pence=p_verified_refund_minor; end if;
 if o.status<>'review' then return false; end if;
 select * into w from public.fountain_global_wallets where user_id=o.user_id and environment=o.environment for update;
 if not found or not w.review_required or w.paid_remaining<o.credits then return false; end if;
 if exists(select 1 from public.fountain_global_credit_debits d where d.user_id=o.user_id and d.environment=o.environment and d.paid_cost>0 and (d.status='reserved' or (d.status='consumed' and d.created_at>=o.paid_at))) then return false; end if;
 update public.fountain_global_credit_orders set status='refunded',refund_amount_pence=p_verified_refund_minor,refund_reconciled_at=now() where id=o.id;
 update public.fountain_global_wallets set paid_remaining=paid_remaining-o.credits,
  review_required=exists(select 1 from public.fountain_global_credit_orders r where r.user_id=o.user_id and r.environment=o.environment and r.status='review')
  where user_id=o.user_id and environment=o.environment;
 return true;
end;
$function$
;
-- The legacy GBP reconciliation entrypoint cannot reconcile USD accidentally.
create or replace function public.fountain_global_reconcile_full_credit_refund(p_order uuid,p_environment text,p_verified_refund_pence integer)
returns boolean language sql security invoker set search_path='' as $$
 select public.fountain_global_reconcile_full_credit_refund_currency(p_order,p_environment,p_verified_refund_pence,'gbp')
$$;
revoke all on function public.fountain_global_reconcile_full_credit_refund_currency(uuid,text,integer,text) from public,anon,authenticated;
grant execute on function public.fountain_global_reconcile_full_credit_refund_currency(uuid,text,integer,text) to service_role;
revoke all on function public.fountain_global_review_credit_intent(uuid,uuid,text,text,integer,text),public.fountain_global_reconcile_full_credit_refund(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.fountain_global_review_credit_intent(uuid,uuid,text,text,integer,text),public.fountain_global_reconcile_full_credit_refund(uuid,text,integer) to service_role;

CREATE OR REPLACE FUNCTION public.fountain_global_profitability(p_environment text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select case when p_environment in ('test','live') then jsonb_build_object(
 'grossPence',(select coalesce(sum(case when currency='gbp' then amount_pence else settled_gbp_amount_pence end),0) from public.fountain_global_credit_orders where environment=p_environment and status='paid'),
 'paidUsdCents',(select coalesce(sum(amount_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status='paid' and currency='usd'),
 'unreconciledUsdOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='paid' and currency='usd' and settled_gbp_amount_pence is null),
 'unreconciledUsdCents',(select coalesce(sum(amount_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status='paid' and currency='usd' and settled_gbp_amount_pence is null),
 'reviewUsdCents',(select coalesce(sum(amount_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status='review' and currency='usd'),
 'refundedUsdCents',(select coalesce(sum(refund_amount_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status='refunded' and currency='usd'),
 'paidOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='paid'),
 'paidCreditsSold',(select coalesce(sum(credits),0) from public.fountain_global_credit_orders where environment=p_environment and status='paid'),
 'reviewPence',(select coalesce(sum(case when currency='gbp' then amount_pence else settled_gbp_amount_pence end),0) from public.fountain_global_credit_orders where environment=p_environment and status='review'),
 'refundedPence',(select coalesce(sum(case when currency='gbp' then refund_amount_pence else null end),0) from public.fountain_global_credit_orders where environment=p_environment and status='refunded'),
 'refundedOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='refunded'),
 'reviewOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='review'),
 'pendingOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='pending'),
 'knownFeesPence',(select coalesce(sum(stripe_fee_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status in ('paid','review','refunded')),
 'unknownFeeOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status in ('paid','review','refunded') and stripe_fee_pence is null),
 'unknownFeeGrossPence',(select coalesce(sum(case when currency='gbp' then amount_pence else settled_gbp_amount_pence end),0) from public.fountain_global_credit_orders where environment=p_environment and status in ('paid','review','refunded') and stripe_fee_pence is null),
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
$function$
;
revoke all on function public.fountain_global_profitability(text) from public,anon,authenticated;
grant execute on function public.fountain_global_profitability(text) to service_role;
commit;
