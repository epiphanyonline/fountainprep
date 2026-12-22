-- Local draft; apply after professional-project-submissions-local.sql.
begin;
create function public.submit_professional_project_pilot(p_student uuid,p_role text,p_version text,p_response text)
returns uuid language plpgsql security invoker set search_path='' as $$
declare result_id uuid;
begin
 if p_student is null or p_role is null or p_version is distinct from 'draft-v1' or p_response is null or char_length(p_response) not between 50 and 6000 then return null; end if;
 if p_role not in ('finance-accounting','data-analytics','project-management','aml-compliance','business-analysis','customer-service','artificial-intelligence','digital-marketing','software-development','business-administration') then return null; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_student::text,0));
 if (select count(*) from public.professional_project_submissions where student_id=p_student and submitted_at>=now()-interval '24 hours')>=3 then return null; end if;
 if exists(select 1 from public.professional_project_submissions where student_id=p_student and programme_id=p_role and programme_version=p_version and response=p_response) then return null; end if;
 insert into public.professional_project_submissions(student_id,programme_id,programme_version,response) values(p_student,p_role,p_version,p_response) returning id into result_id;
 return result_id;
end;
$$;
revoke all on function public.submit_professional_project_pilot(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.submit_professional_project_pilot(uuid,text,text,text) to service_role;
commit;
-- Ownership and consent must be verified by the calling server.
