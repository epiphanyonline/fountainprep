# Fountain Prep Global — product audit and release acceptance

Date: 22 December 2026. This audits the private production pilot (commit 3d6d9f5) against the earlier agreed product, not customer readiness.

**Product:** One learning partner for families worldwide: personalised AI and human tutoring; school/university and exam preparation; interactive languages; financial literacy; and job interview preparation.

## Sources
- Original exam scope and direction: feature/exam-success-ielts-mock-foundation, 4fcb0f6, docs/exam-success/FOUNDATION.md, OFFICIAL_SOURCE_REGISTER.md, WEEKEND_MOCK_PLAN.md and JAMB_PILOT_EDITORIAL_REVIEW.md.
- AYO architecture and goals: integration/unified-mvp-december-2026, 823cd44, docs/ai-tutor/UNIFIED_TUTOR_ARCHITECTURE.md, PIVOT_AND_RELEASE_PLAN.md and INTEGRATED_MVP_ACCEPTANCE.md.
- Original user decisions: Nigeria-first JAMB, WAEC, NECO and IELTS Academic/General; personalised teaching rather than selling past questions; support UK/US/Nigeria/global learners; one account; job-role interview experience using founder avatar, with new costs minimised.
- Founder review of the private pilot: professional is interview-first, academic should include exam preparation and Physics instead of generic Science, language should be interactive, retain the existing homepage heading.

## Gap register
| Product area | Initial pilot | Missing acceptance criteria |
|---|---|---|
| Academic | 18 introductory Maths, English, Science lessons, 9 paths | Physics, structured substantial curriculum by stage/subject, country/board/grade, university subject pathways, assignments, assessed learning and durable per-learner progress. No accreditation claims. |
| Exams | JAMB Maths/English and IELTS Reading guided samples | Return all agreed board/variant entry points. Independently validate country, syllabus year and subject mappings. JAMB additional subjects (Physics, Chemistry, Biology etc. to be reviewed); WAEC/NECO objective/theory/practical; all four IELTS skills for both variants. Real goal/date diagnostic, study plan, revision, timed mock, feedback. |
| Mock engine | Separate exam-success development branch; 36 JAMB English/Maths draft items, not published or independently reviewed | Reuse reviewed components selectively; original or licensed content, sufficient coverage, timed attempts, private server scoring, resumable storage, independent review and secure entitlements. Do not bulk activate draft/paid infrastructure. |
| AYO | Validated contexts and streaming implementation; production live disabled | Authorised low-cost actual multi-turn conversation, subject-specific grounding, diagnose/teach/reteach/review, age safeguards, durable consent-controlled progress, bounded quotas, reliable cancellation and error handling, academic QA; visual/voice assistance separate. |
| Language | Six foundation curricula; phrase lists, example self-review, very limited audio | Interactive guided dialogues with corrective feedback, reliable target-language audio, live typed/spoken conversation, consent-aware recording/transcription, pronunciation feedback audited for each language including Yoruba/Igbo/Hausa. Higher levels need content. |
| Professional | Ten career roles, workplace exercises and buried mock interview centre | Interview-first landing and obvious job-field selection; realistic spoken mock via founder portrait, competency/technical scenarios and honest self-review; adaptive follow-up questions, job-description context and individual feedback still require approved AI. Static portrait is not animated/live avatar; no recording or hiring prediction. |
| Financial | Existing academy linked | Preserve 2 free lessons and existing paid access; do not touch live payment flow. Add real contextual AYO help only after provider approval; full learning progress integration. |
| Human | Existing booking, admin and subjects links | Learner-facing handoff from AI lesson to qualified tutor, verified identities, existing timezone-safe booking and dashboard regression; no new real bookings during testing. |
| Shared experience | One administrator-only private portal; local practice opt-in | Shared authenticated learner identity, adult/parent/child separation and scoped RLS; cross-device progress, safeguarding/privacy/consent, accessible mobile navigation, payment entitlement checks, QA; no public launch before acceptance. |

## First corrective release
- Restore the exact existing headline; obvious exam preparation and job interview links.
- Direct professional route opens role-specific mock interview (written prompts, static founder portrait, optional device voice, local camera preview, self-review and model guidance).
- Add six Physics lessons, two per stage. Retain legacy Science content and saved-progress IDs; present Physics in Global.
- Create a first-class exam centre for JAMB, WAEC, NECO and both IELTS variants. Reuse actual JAMB Maths/English/IELTS Reading starter practice, add clearly labelled shared Maths/English/Physics practice where board-specific alignment is unverified. No full mock, official scoring, licence claims or IELTS speaking/writing/listening readiness claims.
- Open language lessons immediately; compare written replies against authored accepted variants, preserve tone marks, provide retry/model feedback, offer native audio where supplied or an available local device voice. No claim of live AI dialogue or pronunciation scoring.
- Preserve current production homepage, customer booking/Stripe/auth, database and all pilot access/cost settings. Live model activation requires explicit approval; a budget is not a guarantee of zero cost.

## Stop/go criteria for the next release
1. Demonstrate direct mobile user flows (not merely passing build/tests); owner tries the actual authorised portal.
2. Agree release exam coverage, review syllabus and independently validate lesson/question content. Integrate free mock framework only after separate storage/security validation.
3. Obtain explicit approval for any model spend and verify actual credit, usage gates and child-safe model behavior. Show real streamed AYO conversation, multilingual spoken QA, and role-specific AI feedback before calling interactive AI ready.
4. Add persisted learning profile and progress only with tested ownership, permissions, consent and deletion.
5. Test real-world flows for existing paid academy and human tutoring without accidental live transactions. Do not replace public homepage until founder acceptance.

## Second corrective milestone — admin-only live AI
- Founder authorised enabling the existing AI Gateway within the private pilot only. The already-existing daily reservation RPC is service-role only, transactional and capped at 10 total requests per account per UTC day. The project OIDC budget is $5 per calendar month (soft cap, not zero-cost assurance); no new subscription, API key, credit purchase or provider is required. Existing pilot expiration remains in force.
- Interview centre offers optional adaptive text feedback with a validated job role and one model-generated follow-up, while preserving the no-AI mode. A real job interview remains the main experience. The portrait and read-aloud are not an animated avatar; typed answer or device keyboard dictation is required for AI review.
- Language live conversation entry is prominent when enabled. The user explicitly initiates a request, receives a real streamed reply and can use local device speech where supported. Guided lessons remain accessible. No pronunciation scoring, cloud transcription or voice synthesis is activated.
- Exam centre offers a timed original-question challenge for each selected subject/board, plus IELTS Academic and General Training introductory listening, writing and speaking exercises. Writing/speaking text feedback is available through the same quota; these are short exercises rather than complete IELTS papers or independently validated band scores.
- Remaining release gates: comprehensive reviewed curricula, independent exam alignment and robust assessments, hosted consent-based learning records, safeguarding and family identity/permissions, real-device QA and qualified tutor handoff. The private pilot must not be confused with a full public launch.
