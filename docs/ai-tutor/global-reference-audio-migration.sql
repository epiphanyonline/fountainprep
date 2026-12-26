-- Isolated private-pilot cache; only authored phrases, not learner recordings.
create table public.fountain_global_reference_audio (
  id text primary key check (id ~ '^[a-f0-9]{64}$'),
  language text not null check (language in ('yoruba','igbo','hausa')),
  status text not null check (status in ('generating','ready','failed')),
  audio_base64 text check (length(audio_base64) <= 666668),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint global_reference_audio_ready_bytes check ((status = 'ready') = (audio_base64 is not null))
);
create unique index fountain_global_reference_audio_one_generation
  on public.fountain_global_reference_audio (status) where status = 'generating';
alter table public.fountain_global_reference_audio enable row level security;
revoke all on table public.fountain_global_reference_audio from public, anon, authenticated;
grant select, insert, update on table public.fountain_global_reference_audio to service_role;
