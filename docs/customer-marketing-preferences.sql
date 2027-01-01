-- Optional, explicit email marketing preferences. No existing account is opted in.
create table if not exists public.customer_marketing_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null check (email = lower(trim(email))),
  opted_in boolean not null default false,
  consent_version text,
  consented_at timestamptz,
  unsubscribed_at timestamptz,
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  updated_at timestamptz not null default now(),
  check (not opted_in or (consented_at is not null and consent_version is not null and unsubscribed_at is null))
);
alter table public.customer_marketing_preferences enable row level security;
revoke all on public.customer_marketing_preferences from public, anon, authenticated;
grant select, insert, update, delete on public.customer_marketing_preferences to service_role;
