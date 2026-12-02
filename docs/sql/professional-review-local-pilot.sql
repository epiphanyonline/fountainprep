-- LOCAL TEST DRAFT ONLY. Do not apply to hosted production.
-- Existing student_academy_graduations remains the issuance registry.
begin;
create table public.professional_review_evidence (
 student_id uuid not null references public.student_profiles(id) on delete cascade,
 programme_id text not null,
 programme_version text not null,
 evidence_kind text not null check (evidence_kind in ('lesson','assessment','project','final_review')),
 item_id text not null,
 passed boolean not null,
 reviewed_by uuid references auth.users(id) on delete restrict,
 recorded_at timestamptz not null default now(),
 primary key(student_id,programme_id,programme_version,evidence_kind,item_id),
 check (evidence_kind not in ('project','final_review') or reviewed_by is not null)
);
alter table public.professional_review_evidence enable row level security;
revoke all on public.professional_review_evidence from public, anon, authenticated;
grant select,insert,update on public.professional_review_evidence to service_role;
commit;
-- No client write policies. Server grading and reviewer authorization must be
-- implemented before enabling writes. Programme requirements must come from
-- a versioned server catalogue, never from learner-supplied counts.
