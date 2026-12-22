-- LOCAL TEST DRAFT ONLY. No hosted deployment.
begin;
create table public.professional_project_submissions (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references public.student_profiles(id) on delete cascade,
 programme_id text not null,
 programme_version text not null,
 response text not null check (char_length(response) between 50 and 6000),
 submitted_at timestamptz not null default now()
);
create index professional_project_student_idx on public.professional_project_submissions(student_id,programme_id,submitted_at desc);
create table public.professional_project_reviews (
 submission_id uuid primary key references public.professional_project_submissions(id) on delete cascade,
 reviewer_id uuid not null references auth.users(id) on delete restrict,
 analysis smallint not null check(analysis between 0 and 4),
 reasoning smallint not null check(reasoning between 0 and 4),
 recommendations smallint not null check(recommendations between 0 and 4),
 communication smallint not null check(communication between 0 and 4),
 feedback text not null check(char_length(feedback) between 20 and 3000),
 passed boolean generated always as (analysis+reasoning+recommendations+communication>=12 and least(analysis,reasoning,recommendations,communication)>=2) stored,
 reviewed_at timestamptz not null default now()
);
alter table public.professional_project_submissions enable row level security;
alter table public.professional_project_reviews enable row level security;
revoke all on public.professional_project_submissions,public.professional_project_reviews from public,anon,authenticated;
grant select,insert on public.professional_project_submissions,public.professional_project_reviews to service_role;
commit;
-- Each revision is a new submission. No automatic graduation credit.
-- Server must verify learner ownership, programme version, reviewer authorization,
-- submission quotas and consent before accepting writes.
