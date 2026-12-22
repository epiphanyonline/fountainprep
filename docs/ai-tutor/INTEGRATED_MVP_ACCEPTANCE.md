# Integrated December MVP (preview only)

This branch combines `release/december-2026` with `feature/unified-ai-tutor`, preserving existing tutoring, finance, scheduling and security fixes. It does not replace production or apply migrations.

## Intended preview scope
- Academic education: primary, secondary and university preparation; nine introductory lessons and marked practice, plus guided JAMB maths, JAMB English, IELTS reading and homework paths. Not a full curriculum.
- Languages: foundation lessons and self-check practice, with higher levels labelled planned. Review language coverage and accuracy before public launch.
- AYO: unified teaching contexts, deterministic practice, request validation and tested streaming protocol. Live provider calls, voice/vision generation, hosted memory and paid pilots remain restricted to the original reviewed pilot branch; inherited flags do not grant access on this integration branch.
- Professional education: ten starter career pathways, interview centre and guided workplace exercises; reviewed projects, verified certificates and full courses are not approved for this preview.
- Financial education and human tutoring: existing paths are preserved; no checkout, account or calendar mutations are performed during build testing.

## Release gates
1. Automated test suite and full Next.js build with synthetic environment placeholders.
2. Preview route and interactive smoke tests using only fictional information.
3. Controlled integration tests against an isolated database for account/access, learning persistence, payment/webhook and tutoring flows. Review the security SQL against real schema before applying it.
4. Confirm provider budget, authorised test identity, consent, quota and safe content controls; demonstrate a live streamed answer, voice if enabled, and tested failure/cancellation before enabling AYO.
5. Review educational content; confirm desired launch curriculum and certificate criteria. Approve production deploy separately.

Do not copy real learners or payment information into the preview. Do not enable provider/storage pilot flags or apply SQL on the live database as part of this integration.

## Second integration milestone
- Eighteen introductory academic lessons across nine stage/subject pathways and one marked workplace case for each of ten career roles.
- Explicit opt-in device practice history for study and language modules, scoped by learning area, with removal control. No account identifier, transcript or raw learner answers are stored. It is not account sync or a certificate record.
- A separate isolated-branch runtime gate is now implemented for genuine AYO text streaming, voice/vision and hosted memory. For testing, create a reviewed **separate** Supabase project and set branch-specific `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` to that project. Set `AYO_ISOLATED_SUPABASE_PROJECT_REF` to its exact 20-character ref. The Fountain Prep production ref is rejected regardless of flags. Only after schema, authority, synthetic accounts, consent and budget verification set `AYO_ISOLATED_TEST_APPROVED=true`, then the existing independent feature, access and budget approval flags and user allowlists. Existing production credentials and original pilot flags alone cannot activate the new branch. Do not enable flags just to demonstrate UI.
- PostgreSQL CI fixture exercises memory isolation, consent withdrawal, capped usage, project submission and review constraints using synthetic rows. Browser regression checks run against a built app with dummy credentials and outside requests blocked.
- No production migration, hosted AYO activation, live provider call, payment or new paid plan is performed in this milestone. Professional paid submissions and certificate issuance remain restricted pending verified account/subscription testing.
