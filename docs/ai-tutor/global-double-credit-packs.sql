-- Preserve the quantities of historical orders, including delayed Stripe events.
-- New terms version must store the newly approved pack quantities. No balances
-- or payments are rewritten; this additive compatibility change is AI-only.
alter table public.fountain_global_credit_orders
  drop constraint fountain_global_credit_orders_check,
  add constraint fountain_global_credit_orders_check check (
    (pack='starter' and amount_pence=299 and
      credits=case when purchase_terms_version='2026-12-credit-purchase-v2' then 40 else 20 end)
    or (pack='plus' and amount_pence=699 and
      credits=case when purchase_terms_version='2026-12-credit-purchase-v2' then 120 else 60 end)
    or (pack='max' and amount_pence=1499 and
      credits=case when purchase_terms_version='2026-12-credit-purchase-v2' then 300 else 150 end)
  );
