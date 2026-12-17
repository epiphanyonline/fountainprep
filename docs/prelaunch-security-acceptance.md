# Pre-launch security acceptance (isolated database and preview only)

Do not run write tests against production. Use synthetic accounts and messages, test-mode payments, and a separate database. No actual learner details.

| Case | Expected |
| --- | --- |
| Anonymous enquiry without account ID | Accepted; sender VISITOR |
| Anonymous enquiry with claimed account ID | 401; no ticket |
| Forged or expired bearer | 401; no ticket or reply |
| Parent/Tutor attempts admin reply | 403; no message or email |
| Active admin reply | Saved with authenticated admin ID |
| Disabled admin reply | 403 |
| Authenticated enquiry with forged role or ID | Uses verified account identity only |
| Oversized support fields | 400 |
| Public signup with requested ADMIN role | Creates ordinary parent, not administrator |
| Parent, adult learner and tutor signup | Valid expected profile and onboarding |
| Parent attempts self-promotion or reactivation | Rejected; original profile unchanged |
| Existing active admin login and profile management | Works |
| Anonymous and ordinary users read private support and tutor communications | No private rows |
| Anonymous and ordinary users write curriculum | Denied |
| Public curriculum read | Works |
| Admin curriculum edit | Works |
| Guest support submission via server | Ticket and confirmation email work |
| Admin read/update support status | Works |
| Tutor invitation and communications flows | Verify required access; amend policy if a legitimate tutor flow is blocked |

Before release: audit role-dependent security-definer functions and other admin endpoints, check RLS advisors, verify auth signup trigger ownership and service role bypass, confirm tutor-facing event dependencies, review registration account type changes, test booking/Stripe and classroom regressions. Review rate limits, support email delivery and safeguarding workflows. Verify the exact production candidate includes the tested security and calendar fixes without losing the currently deployed rewards. Never apply review SQL automatically.
