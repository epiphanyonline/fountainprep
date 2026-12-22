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
