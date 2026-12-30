-- Additive, restricted RPC, only for verified credit PaymentIntent metadata.
-- Lock the same order as fulfilment, so reversals delivered first cannot mint credit.
create function public.fountain_global_review_credit_intent(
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
 update public.fountain_global_credit_orders set status='review',stripe_intent_id=p_intent where id=o.id;
 update public.fountain_global_wallets set review_required=true where user_id=o.user_id and environment=o.environment;
 return true;
end;
$$;
revoke all on function public.fountain_global_review_credit_intent(uuid,uuid,text,text,integer,text) from public,anon,authenticated;
grant execute on function public.fountain_global_review_credit_intent(uuid,uuid,text,text,integer,text) to service_role;
