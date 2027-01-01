create table public.support_ai_events (
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 actor_hash text not null, kind text not null check (kind in ('faq','ai','handoff')),
 question text not null check (length(question)<=1000), answer text not null default '' check (length(answer)<=4000),
 state text not null default 'reserved' check (state in ('reserved','answered','handoff','failed'))
);
alter table public.support_ai_events enable row level security;
revoke all on public.support_ai_events from public, anon, authenticated;
grant select,insert,update,delete on public.support_ai_events to service_role;
create index support_ai_events_created_idx on public.support_ai_events(created_at);
create index support_ai_events_actor_idx on public.support_ai_events(actor_hash,created_at);
create function public.support_ai_reserve(p_actor text,p_kind text,p_question text) returns uuid
language plpgsql security invoker set search_path='' as $$
declare v_id uuid; v_start timestamptz:=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
begin
 if p_kind not in ('faq','ai','handoff') or length(p_question)>1000 or length(p_actor)<>64 then return null; end if;
 perform pg_advisory_xact_lock(726019382);
 if (select count(*) from public.support_ai_events where created_at>=v_start)>=300 or
 (select count(*) from public.support_ai_events where actor_hash=p_actor and created_at>=v_start)>=20 then return null; end if;
 if p_kind='ai' and ((select count(*) from public.support_ai_events where kind='ai' and created_at>=v_start)>=30 or (select count(*) from public.support_ai_events where kind='ai' and actor_hash=p_actor and created_at>=v_start)>=5) then return null; end if;
 insert into public.support_ai_events(actor_hash,kind,question) values(p_actor,p_kind,p_question) returning id into v_id;
 return v_id;
end; $$;
revoke all on function public.support_ai_reserve(text,text,text) from public,anon,authenticated;
grant execute on function public.support_ai_reserve(text,text,text) to service_role;