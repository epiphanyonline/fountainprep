# Fixed USD AI credit pricing — release gates

- Public USD packs: 40 for $3.99 (399 cents), 120 for $9.99 (999 cents), 300 for $21.99 (2199 cents). No per-country price estimates or Adaptive Pricing for USD sessions.
- Keep existing GBP test, refund and live tutoring records unchanged. The old admin live verification pilot remains GBP.
- `FOUNTAIN_GLOBAL_USD_CREDIT_PRICING=true` enables new USD orders, only after the review SQL has been validated and applied. The flag remains OFF by default, including preview.
- Existing USD order verification/refunds must remain supported even if the flag is later disabled. Do not roll back to the earlier GBP-only webhook code after any USD order exists.
- The actual USD charge is recorded in original minor units and currency. Only actual Stripe GBP balance transaction data contributes to reconciled GBP gross; missing settlement records are separately disclosed.
- Refund approval must use the original currency and amount. Use the currency-aware restricted refund reconciliation function for USD; the old GBP wrapper cannot reconcile USD. Confirm full Stripe refund and unused credits externally before reconciling.

## Staging before activation

1. Apply `global-usd-credit-pricing-review.sql` against an isolated database with the current schema; verify existing GBP test and refunded rows remain unchanged. Confirm RLS and service-role-only permissions.
2. Test every USD pack in Stripe test mode, with USD checkout totals exactly matching the displayed price regardless of country. Test stale quote, cancellation, retry, unauthorized purchase, payment webhook replay, test/live isolation, wrong currency or amount, and refund/dispute/reconciliation. Do not use a live card.
3. Verify the wallet grants exactly 40/120/300, once only. Confirm GBP history still displays pounds and USD history displays dollars. Confirm free and paid deduction rules unchanged.
4. Confirm actual GBP balance transaction gross and fees on the admin profitability dashboard, and the warning when conversion settlement is missing. Check refunds/disputes are excluded from paid revenue. Confirm live bookings and other checkout types still work without changes.
5. Stage production-compatible schema and deployment with feature flag off. Only enable USD after approved release checks. If there is a problem, disable new USD checkout via the flag while continuing to handle already-open USD checkouts, payment confirmations, webhooks and refunds.
