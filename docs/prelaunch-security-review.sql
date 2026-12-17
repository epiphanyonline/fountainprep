-- REVIEW ONLY: not an automatic migration. Test on a separate database before applying.
-- Based on current production signup trigger. Preserve existing account records.
begin;
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_role text;
  v_account_type text;
  v_full_name text;
  v_country text;
  v_timezone text;
  v_currency text;
  v_parent_profile_id uuid;
  v_all_ages_level_id uuid;
begin
  v_role := upper(
    coalesce(new.raw_user_meta_data ->> 'role', 'PARENT')
  );

  -- Self-registration never creates an administrator.
  if v_role not in ('PARENT', 'TUTOR') then
    v_role := 'PARENT';
  end if;

  v_account_type := upper(
    coalesce(new.raw_user_meta_data ->> 'account_type', 'PARENT')
  );

  if v_role = 'TUTOR' then
    v_account_type := 'TUTOR';
  elsif v_account_type <> 'ADULT_LEARNER' then
    v_account_type := 'PARENT';
  end if;

  v_full_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    split_part(coalesce(new.email, 'Learner'), '@', 1)
  );

  v_country := coalesce(
    nullif(new.raw_user_meta_data ->> 'country', ''),
    'United Kingdom'
  );

  v_timezone := coalesce(
    nullif(new.raw_user_meta_data ->> 'timezone', ''),
    case
      when lower(v_country) in ('nigeria', 'ng')
        then 'Africa/Lagos'
      else 'Europe/London'
    end
  );

  v_currency := case
    when lower(v_country) in ('nigeria', 'ng') then 'NGN'
    when lower(v_country) in ('united states', 'usa', 'us') then 'USD'
    when lower(v_country) in ('canada', 'ca') then 'CAD'
    when lower(v_country) in ('australia', 'au') then 'AUD'
    else 'GBP'
  end;

  /*
   * Create/update the main user profile for every new Auth user.
   */
  insert into public.user_profiles (
    id,
    role,
    full_name,
    email,
    phone,
    country,
    timezone,
    account_type,
    is_active
  )
  values (
    new.id,

    case
      when v_role = 'TUTOR' then 'TUTOR'::app_role
      else 'PARENT'::app_role
    end,

    v_full_name,
    new.email,
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    v_country,
    v_timezone,

    case
      when v_account_type = 'ADULT_LEARNER' then 'ADULT_LEARNER'
      when v_role = 'TUTOR' then 'TUTOR'
      else 'PARENT'
    end,

    true
  )
  on conflict (id) do update
  set
    full_name = excluded.full_name,
    email = excluded.email,
    phone = excluded.phone,
    country = excluded.country,
    timezone = excluded.timezone,
    account_type = excluded.account_type,
    is_active = true;

  /*
   * Create parent_profiles for ordinary parents AND adult learners.
   */
  if v_role = 'PARENT' or v_account_type = 'ADULT_LEARNER' then

    insert into public.parent_profiles (
      user_id,
      full_name,
      phone,
      country_of_residence,
      timezone,
      preferred_currency,
      account_type
    )
    values (
      new.id,
      v_full_name,
      nullif(new.raw_user_meta_data ->> 'phone', ''),
      v_country,
      v_timezone,
      v_currency,

      case
        when v_account_type = 'ADULT_LEARNER'
          then 'ADULT_LEARNER'
        else 'PARENT'
      end
    )
    on conflict (user_id) do update
    set
      full_name = excluded.full_name,
      phone = excluded.phone,
      country_of_residence = excluded.country_of_residence,
      timezone = excluded.timezone,
      preferred_currency = excluded.preferred_currency,
      account_type = excluded.account_type,
      updated_at = now()

    returning id into v_parent_profile_id;

  end if;

  /*
   * Adult learners also need their own learner/student profile.
   */
  if v_account_type = 'ADULT_LEARNER' then

    select id
    into v_all_ages_level_id
    from public.learning_levels
    where
      upper(coalesce(code, '')) = 'ALL_AGES'
      or lower(coalesce(name, '')) = 'all ages'
    order by
      case
        when upper(coalesce(code, '')) = 'ALL_AGES' then 1
        else 2
      end
    limit 1;

    if not exists (
      select 1
      from public.student_profiles
      where parent_id = v_parent_profile_id
        and is_self_learner = true
    ) then

      insert into public.student_profiles (
        parent_id,
        full_name,
        school_year_level,
        curriculum_type,
        subjects_needed,
        learning_notes,
        parent_goal_for_student,
        country_system,
        country_class_label,
        learning_level_id,
        is_self_learner,
        age_group
      )
      values (
        v_parent_profile_id,
        v_full_name,
        'Adult Learner',
        'Adult Language Learning',
        nullif(new.raw_user_meta_data ->> 'language_interest', ''),
        nullif(new.raw_user_meta_data ->> 'learning_notes', ''),
        nullif(new.raw_user_meta_data ->> 'learning_goal', ''),
        v_country,
        'Adult Learner',
        v_all_ages_level_id,
        true,
        'ADULT'
      );

    end if;
  end if;

  return new;
end;
$function$;

-- Browser users cannot promote themselves or reactivate a disabled account.
-- Trusted server-side provisioning and existing active admins can manage roles.
create or replace function public.guard_user_profile_privileges()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') and not public.is_admin() then
    if tg_op = 'INSERT' then
      if new.role is null or new.role::text not in ('PARENT', 'TUTOR')
        or new.account_type = 'ADMIN' then
        raise exception 'Invalid public account role' using errcode = '42501';
      end if;
    elsif new.role is distinct from old.role
       or new.is_active is distinct from old.is_active
       or (new.account_type = 'ADMIN' and old.account_type is distinct from new.account_type) then
      raise exception 'Privileged profile fields cannot be changed' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
create trigger guard_user_profile_privileges
before insert or update on public.user_profiles
for each row execute function public.guard_user_profile_privileges();

-- Preserve public curriculum browsing and authorised admin editing.
alter table public.curriculum_subjects enable row level security;
create policy "Public curriculum read" on public.curriculum_subjects for select to anon, authenticated using (true);
create policy "Admin curriculum manage" on public.curriculum_subjects for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
alter table public.curriculum_stages enable row level security;
create policy "Public curriculum read" on public.curriculum_stages for select to anon, authenticated using (true);
create policy "Admin curriculum manage" on public.curriculum_stages for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
alter table public.curriculum_strands enable row level security;
create policy "Public curriculum read" on public.curriculum_strands for select to anon, authenticated using (true);
create policy "Admin curriculum manage" on public.curriculum_strands for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
alter table public.curriculum_modules enable row level security;
create policy "Public curriculum read" on public.curriculum_modules for select to anon, authenticated using (true);
create policy "Admin curriculum manage" on public.curriculum_modules for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
alter table public.curriculum_lessons enable row level security;
create policy "Public curriculum read" on public.curriculum_lessons for select to anon, authenticated using (true);
create policy "Admin curriculum manage" on public.curriculum_lessons for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Support forms submit via a service-role API. Admin UI reads messages and updates threads.
-- Requires authenticated reply route and independent support submission API review.
drop policy "Anyone can create support threads" on public.support_threads;
drop policy "Anyone can create support messages" on public.support_messages;
drop policy "Admins can read support threads" on public.support_threads;
drop policy "Admins can read support messages" on public.support_messages;
create policy "Active admin support thread read" on public.support_threads for select to authenticated using ((select public.is_admin()));
create policy "Active admin support thread update" on public.support_threads for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Active admin support message read" on public.support_messages for select to authenticated using ((select public.is_admin()));
alter table public.support_threads enable row level security;
alter table public.support_messages enable row level security;

-- Validate tutor-facing event access before applying these restrictions.
alter table public.tutor_events enable row level security;
create policy "Active admin manage" on public.tutor_events for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
alter table public.tutor_event_invites enable row level security;
create policy "Active admin manage" on public.tutor_event_invites for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
alter table public.tutor_communications enable row level security;
create policy "Active admin manage" on public.tutor_communications for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
commit;
