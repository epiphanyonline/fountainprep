\set ON_ERROR_STOP on
-- Standalone PostgreSQL CI fixture. Never execute against a linked project.
do $$ begin
 if current_database() <> 'fountainprep_ayo_test' then raise exception 'Wrong disposable database'; end if;
 if exists(select 1 from pg_tables where schemaname='public') then raise exception 'Expected empty database'; end if;
end $$;
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema public,auth to anon,authenticated,service_role;
grant execute on function auth.uid() to anon,authenticated,service_role;
create table public.student_profiles(id uuid primary key);
insert into auth.users values('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002'),('00000000-0000-4000-8000-000000000003');
insert into public.student_profiles values('10000000-0000-4000-8000-000000000001');
\ir ayo-memory-local-pilot.sql
\ir ayo-usage-pilot-local.sql
\ir professional-project-submissions-local.sql
\ir professional-review-local-pilot.sql
\ir professional-submission-quota-local.sql
insert into public.ayo_memory_pilot_enrollment(user_id,enrollment_id) values
 ('00000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000002');
insert into public.ayo_memory_pilot_attempt(user_id,enrollment_id,context_key,question_id,correct) values
 ('00000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','exam:jamb-maths','synthetic-a',true),
 ('00000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000002','exam:jamb-maths','synthetic-b',false);
insert into public.ayo_memory_pilot_exchange(user_id,enrollment_id,event_id,context_key,mode) values
 ('00000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001','exam:jamb-maths','teach'),
 ('00000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000002','30000000-0000-4000-8000-000000000002','exam:jamb-maths','teach');
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $$ begin
 if (select count(*) from public.ayo_memory_pilot_enrollment) <> 1 or (select count(*) from public.ayo_memory_pilot_attempt)<>1 or (select count(*) from public.ayo_memory_pilot_exchange)<>1 then raise exception 'Cross-account memory read'; end if;
 if exists(select from public.ayo_memory_pilot_attempt where question_id='synthetic-b') then raise exception 'Other learner attempt visible'; end if;
 begin insert into public.ayo_memory_pilot_attempt(user_id,enrollment_id,context_key,question_id,correct) values('00000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','exam:jamb-maths','forged',true); raise exception 'Forged client grade allowed'; exception when insufficient_privilege then null; end;
 begin perform public.ayo_reserve_pilot_usage('00000000-0000-4000-8000-000000000001','text'); raise exception 'Client quota mutation allowed'; exception when insufficient_privilege then null; end;
 begin perform count(*) from public.professional_project_submissions; raise exception 'Client private project read allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set role anon;
do $$ begin
 begin perform count(*) from public.ayo_memory_pilot_attempt; raise exception 'Anonymous memory read allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
\echo PASS learner isolation, client mutation and anonymous read restrictions
set role service_role;
delete from public.ayo_memory_pilot_enrollment where user_id='00000000-0000-4000-8000-000000000001';
do $$ begin
 if exists(select from public.ayo_memory_pilot_attempt where question_id='synthetic-a') or exists(select from public.ayo_memory_pilot_exchange where event_id='30000000-0000-4000-8000-000000000001') then raise exception 'Consent withdrawal failed'; end if;
 if not exists(select from public.ayo_memory_pilot_attempt where question_id='synthetic-b') then raise exception 'Other learner removed'; end if;
 begin insert into public.ayo_memory_pilot_attempt(user_id,enrollment_id,context_key,question_id,correct) values('00000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','exam:jamb-maths','stale',true); raise exception 'Revoked session wrote'; exception when foreign_key_violation then null; end;
end $$;
\echo PASS consent withdrawal and stale enrolment rejection
do $$ declare u uuid; i int; j int; begin
 -- Exactly 60 text requests using six distinct synthetic users; per-user cap is 10.
 for i in 1..6 loop
  u=md5('text-'||i)::uuid;
  for j in 1..10 loop if not public.ayo_reserve_pilot_usage(u,'text') then raise exception 'Unexpected text rejection'; end if; end loop;
  if public.ayo_reserve_pilot_usage(u,'text') then raise exception 'User quota exceeded'; end if;
 end loop;
 if public.ayo_reserve_pilot_usage(md5('text-other')::uuid,'text') then raise exception 'Text quota exceeded'; end if;
 for i in 1..3 loop
  u=md5('voice-'||i)::uuid;
  for j in 1..10 loop if not public.ayo_reserve_pilot_usage(u,'voice') then raise exception 'Unexpected voice rejection'; end if; end loop;
 end loop;
 if public.ayo_reserve_pilot_usage(md5('voice-other')::uuid,'voice') then raise exception 'Voice quota exceeded'; end if;
 for j in 1..10 loop if not public.ayo_reserve_pilot_usage(md5('vision')::uuid,'vision') then raise exception 'Unexpected vision rejection'; end if; end loop;
 if public.ayo_reserve_pilot_usage(md5('vision-other')::uuid,'vision') or public.ayo_reserve_pilot_usage(md5('invalid')::uuid,'invalid') then raise exception 'Invalid quota reservation'; end if;
 if (select used from public.ayo_pilot_usage where scope='global')<>100 then raise exception 'Quota accounting mismatch'; end if;
end $$;
\echo PASS service-only per-feature, per-user and global quotas
do $$ declare s uuid:='10000000-0000-4000-8000-000000000001'; first_id uuid; second_id uuid; third_id uuid; begin
 first_id=public.submit_professional_project_pilot(s,'data-analytics','draft-v1',repeat('synthetic answer A ',5));
 if first_id is null then raise exception 'Submission rejected'; end if;
 if public.submit_professional_project_pilot(s,'data-analytics','draft-v1',repeat('synthetic answer A ',5)) is not null then raise exception 'Duplicate accepted'; end if;
 second_id=public.submit_professional_project_pilot(s,'data-analytics','draft-v1',repeat('synthetic answer B ',5));
 third_id=public.submit_professional_project_pilot(s,'data-analytics','draft-v1',repeat('synthetic answer C ',5));
 if second_id is null or third_id is null then raise exception 'Valid revisions rejected'; end if;
 if public.submit_professional_project_pilot(s,'data-analytics','draft-v1',repeat('synthetic answer D ',5)) is not null then raise exception 'Daily cap exceeded'; end if;
 insert into public.professional_project_reviews(submission_id,reviewer_id,analysis,reasoning,recommendations,communication,feedback) values(first_id,'00000000-0000-4000-8000-000000000003',4,4,4,1,'Fictional review of synthetic work.');
 if (select passed from public.professional_project_reviews where submission_id=first_id) then raise exception 'Weak criterion incorrectly passed'; end if;
 insert into public.professional_project_reviews(submission_id,reviewer_id,analysis,reasoning,recommendations,communication,feedback) values(second_id,'00000000-0000-4000-8000-000000000003',3,3,3,3,'Fictional review of synthetic work.');
 if not (select passed from public.professional_project_reviews where submission_id=second_id) then raise exception 'Valid review rejected'; end if;
 begin insert into public.professional_review_evidence(student_id,programme_id,programme_version,evidence_kind,item_id,passed) values(s,'data-analytics','draft-v1','final_review','synthetic',true); raise exception 'Unreviewed final credit accepted'; exception when check_violation then null; end;
end $$;
reset role;
\echo PASS professional submission limits and review evidence constraints
\echo ALL AYO AND PROFESSIONAL DATABASE FIXTURE ASSERTIONS PASSED
