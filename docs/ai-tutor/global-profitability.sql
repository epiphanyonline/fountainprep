-- Metadata-only billing telemetry; existing service-role table ACLs remain.
alter table public.fountain_global_credit_debits
 add column gateway_model text check(length(gateway_model)<=180),
 add column gateway_generation_id text check(length(gateway_generation_id)<=180),
 add column gateway_cost_usd numeric(18,10) check(gateway_cost_usd>=0),
 add column gateway_input_tokens integer check(gateway_input_tokens>=0),
 add column gateway_output_tokens integer check(gateway_output_tokens>=0);
alter table public.fountain_global_credit_orders
 add column stripe_fee_pence integer check(stripe_fee_pence>=0);
-- Lifetime exact ledger totals; test and live remain isolated. The review
-- total is excluded from safe revenue until finance has reconciled it.
create function public.fountain_global_profitability(p_environment text)
returns jsonb language sql stable security invoker set search_path='' as $$
 select case when p_environment in ('test','live') then jsonb_build_object(
 'grossPence',(select coalesce(sum(amount_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status='paid'),
 'paidOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='paid'),
 'paidCreditsSold',(select coalesce(sum(credits),0) from public.fountain_global_credit_orders where environment=p_environment and status='paid'),
 'reviewPence',(select coalesce(sum(amount_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status='review'),
 'reviewOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='review'),
 'pendingOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status='pending'),
 'knownFeesPence',(select coalesce(sum(stripe_fee_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status in ('paid','review')),
 'unknownFeeOrders',(select count(*) from public.fountain_global_credit_orders where environment=p_environment and status in ('paid','review') and stripe_fee_pence is null),
 'unknownFeeGrossPence',(select coalesce(sum(amount_pence),0) from public.fountain_global_credit_orders where environment=p_environment and status in ('paid','review') and stripe_fee_pence is null),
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
