-- Isolated, account-opt-in practice summaries. No existing tables altered.
create table public.fountain_global_progress_consent (
 user_id uuid primary key references auth.users(id) on delete cascade,
 id uuid not null default gen_random_uuid(),
 created_at timestamptz not null default now(),
 unique(user_id,id)
);
create table public.fountain_global_progress_results (
 user_id uuid not null,
 enrollment_id uuid not null,
 scope text not null check (length(scope) between 1 and 120),
 item text not null check (length(item) between 1 and 120),
 correct integer not null,
 total integer not null check(total between 1 and 1000),
 updated_at timestamptz not null default now(),
 check(correct between 0 and total),
 primary key(user_id,enrollment_id,scope,item),
 foreign key(user_id,enrollment_id) references public.fountain_global_progress_consent(user_id,id) on delete cascade
);
alter table public.fountain_global_progress_consent enable row level security;
alter table public.fountain_global_progress_results enable row level security;
revoke all on public.fountain_global_progress_consent,public.fountain_global_progress_results from public,anon,authenticated;
grant select,insert,update,delete on public.fountain_global_progress_consent,public.fountain_global_progress_results to service_role;
