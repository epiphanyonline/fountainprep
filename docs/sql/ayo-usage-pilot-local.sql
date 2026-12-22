-- LOCAL TEST ONLY. Do not apply to hosted database without review.
begin;
create table public.ayo_pilot_usage (
 day date not null,
 scope text not null,
 used integer not null check (used >= 0),
 primary key(day,scope)
);
alter table public.ayo_pilot_usage enable row level security;
revoke all on public.ayo_pilot_usage from public, anon, authenticated;
grant select,insert,update on public.ayo_pilot_usage to service_role;

create function public.ayo_reserve_pilot_usage(p_user_id uuid,p_feature text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
 d date := (now() at time zone 'UTC')::date;
 user_scope text := 'user:' || p_user_id::text;
 feature_scope text := 'feature:' || p_feature;
 global_count integer;
 user_count integer;
 feature_count integer;
 feature_limit integer;
begin
 if p_user_id is null or p_feature is null or p_feature not in ('text','voice','vision') then return false; end if;
 feature_limit := case p_feature when 'text' then 60 when 'voice' then 30 else 10 end;
 -- Serialize reservations for a UTC day; all counters change together.
 perform pg_catalog.pg_advisory_xact_lock(617230, d - date '2000-01-01');
 select used into global_count from public.ayo_pilot_usage where day=d and scope='global';
 select used into user_count from public.ayo_pilot_usage where day=d and scope=user_scope;
 select used into feature_count from public.ayo_pilot_usage where day=d and scope=feature_scope;
 if coalesce(global_count,0)>=100 or coalesce(user_count,0)>=10 or coalesce(feature_count,0)>=feature_limit then
 return false;
 end if;
 insert into public.ayo_pilot_usage(day,scope,used)
 values(d,'global',1),(d,user_scope,1),(d,feature_scope,1)
 on conflict(day,scope) do update set used=ayo_pilot_usage.used+1;
 return true;
end;
$$;
revoke all on function public.ayo_reserve_pilot_usage(uuid,text) from public,anon,authenticated;
grant execute on function public.ayo_reserve_pilot_usage(uuid,text) to service_role;
commit;
