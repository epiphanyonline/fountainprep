# Fountain Prep Global credit release
Approved: 10 one-time starter credits; standard text 1, extended text/audio 2.
GBP packs: 40 £2.99, 120 £6.99, 300 £14.99. No subscription or automatic top-up.
Live tutoring and premium academy entitlements remain separate.

## Test deployment
- Branch: pilot/global-production; Vercel Preview only. Release preview and preview AI flags must be branch scoped. Administrator allowlist still applies. A test-mode Stripe key is required (sk_test_ or rk_test_); live keys are rejected by credit checkout. Never replace the production Stripe key.
- Test and live wallets, orders and debits are partitioned by environment. The old pilot daily-credit ledger is unchanged.
- Verify the new homepage and six links; sign in with existing approved admin; confirm 10 starter credits; request one AI response; check balance. Use a Stripe test card (4242 4242 4242 4242, any future expiry and test CVC) in test-mode Checkout. Verify return, concurrent/duplicate confirmation, cancellation, and test wallet persistence; never submit a real card. Test payment does not add live credits.
- Test free allowance is capped at 10 AI attempts/day and 30/month. First public release capacity is conservatively capped at 50 per user per day, 100 platform attempts/day, 1,500/month, and 150 free-funded credits/month; adjust only after unit-cost and project budget review. Failed attempt counts towards capacity, while debited credits are restored if no answer arrives.

## Before production
- Review end-to-end test payment and pilot AI costs, including audio, fraud/disputes, refunds, taxes and refund/payment terms. Confirm the adult learner/parent-controlled usage policy, AI/voice data handling, and support process; children must not independently transact. No live funds accepted until this review is complete.
- Verify the existing Stripe webhook is subscribed to checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.expired, checkout.session.async_payment_failed, charge.refunded and charge.dispute.created. The new metadata-tagged credit dispatch does not change existing booking or academy branches. Test webhooks / return verification and failed payment recovery. Review any pending order before telling customer to buy again.
- Review/reconcile all interrupted reserved debits and refund/dispute wallets (wallet is frozen on Stripe refund/dispute; manual reconciliation required). Confirm support coverage and ledger retention.
- Confirm actual eligible-model pricing and Gateway project spending allowance. Starter credits are limited platform-wide; no hard provider USD cap is asserted here.
- Only after explicit release approval, set FOUNTAIN_GLOBAL_PUBLIC_ENABLED, FOUNTAIN_GLOBAL_PUBLIC_AI_ENABLED, FOUNTAIN_GLOBAL_LIVE_PURCHASES_ENABLED on Production. Use verified live Stripe key only. Verify home, login/booking, checkout, user sessions, live tutor access, academy payment flows and paid credit end to end. Roll back selected deployment if regression.
- Nigerian bank payment: defer to verified Nigerian payment integration (e.g. Paystack with matching Fountain Prep business settlement account); no manual credit from a transfer screenshot.
