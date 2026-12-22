\set ON_ERROR_STOP on
-- Disposable PostgreSQL fixture only. No real customer data or credentials.
DO $$ BEGIN
 IF current_database() <> 'fountainprep_security_test' OR EXISTS (
   SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
   WHERE n.nspname='public' AND c.relkind='r'
 ) THEN RAISE EXCEPTION 'Use a new disposable fountainprep_security_test database'; END IF;
END $$;
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
GRANT USAGE ON SCHEMA auth,public TO anon,authenticated;
CREATE TYPE public.app_role AS ENUM ('PARENT','TUTOR','ADMIN');
CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,raw_user_meta_data jsonb);
CREATE TABLE public.user_profiles(id uuid PRIMARY KEY,role app_role NOT NULL,full_name text,email text,phone text,country text,timezone text,account_type text,is_active boolean DEFAULT true);
CREATE TABLE public.parent_profiles(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid UNIQUE,full_name text,phone text,country_of_residence text,timezone text,preferred_currency text,account_type text,updated_at timestamptz DEFAULT now());
CREATE TABLE public.learning_levels(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),code text,name text);
CREATE TABLE public.student_profiles(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),parent_id uuid,full_name text,school_year_level text,curriculum_type text,subjects_needed text,learning_notes text,parent_goal_for_student text,country_system text,country_class_label text,learning_level_id uuid,is_self_learner boolean,age_group text);
CREATE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
 SELECT EXISTS(SELECT 1 FROM public.user_profiles WHERE id=auth.uid() AND role::text='ADMIN' AND is_active=true)
$$;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage user profiles" ON public.user_profiles FOR ALL TO authenticated USING(is_admin()) WITH CHECK(is_admin());
CREATE POLICY "Users can create own user profile" ON public.user_profiles FOR INSERT TO authenticated WITH CHECK(id=auth.uid());
CREATE POLICY "Users can update own user profile" ON public.user_profiles FOR UPDATE TO authenticated USING(id=auth.uid()) WITH CHECK(id=auth.uid());
CREATE POLICY "Users can view own user profile" ON public.user_profiles FOR SELECT TO authenticated USING(id=auth.uid() OR is_admin());
CREATE TABLE public.support_threads(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),label text);
INSERT INTO public.support_threads(label) VALUES ('synthetic fixture');
CREATE TABLE public.support_messages(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),label text);
INSERT INTO public.support_messages(label) VALUES ('synthetic fixture');
CREATE TABLE public.tutor_events(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),label text);
INSERT INTO public.tutor_events(label) VALUES ('synthetic fixture');
CREATE TABLE public.tutor_event_invites(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),label text);
INSERT INTO public.tutor_event_invites(label) VALUES ('synthetic fixture');
CREATE TABLE public.tutor_communications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),label text);
INSERT INTO public.tutor_communications(label) VALUES ('synthetic fixture');
CREATE TABLE public.curriculum_subjects(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),label text);
INSERT INTO public.curriculum_subjects(label) VALUES ('synthetic fixture');
CREATE TABLE public.curriculum_stages(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),label text);
INSERT INTO public.curriculum_stages(label) VALUES ('synthetic fixture');
CREATE TABLE public.curriculum_strands(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),label text);
INSERT INTO public.curriculum_strands(label) VALUES ('synthetic fixture');
CREATE TABLE public.curriculum_modules(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),label text);
INSERT INTO public.curriculum_modules(label) VALUES ('synthetic fixture');
CREATE TABLE public.curriculum_lessons(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),label text);
INSERT INTO public.curriculum_lessons(label) VALUES ('synthetic fixture');

CREATE POLICY "Anyone can create support threads" ON public.support_threads FOR INSERT TO anon,authenticated WITH CHECK(true);
CREATE POLICY "Anyone can create support messages" ON public.support_messages FOR INSERT TO anon,authenticated WITH CHECK(true);
CREATE POLICY "Admins can read support threads" ON public.support_threads FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM user_profiles WHERE id=auth.uid() AND role::text='ADMIN'));
CREATE POLICY "Admins can read support messages" ON public.support_messages FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM user_profiles WHERE id=auth.uid() AND role::text='ADMIN'));
GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public TO anon,authenticated;
INSERT INTO learning_levels(code,name) VALUES ('ALL_AGES','All Ages');
INSERT INTO user_profiles(id,role,account_type,is_active) VALUES
 ('00000000-0000-4000-8000-000000000001','ADMIN','ADMIN',true),
 ('00000000-0000-4000-8000-000000000002','ADMIN','ADMIN',false),
 ('00000000-0000-4000-8000-000000000003','PARENT','PARENT',true);
-- Apply the exact patch, not a reimplementation.
\ir prelaunch-security-review.sql
CREATE TRIGGER test_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
INSERT INTO auth.users VALUES
 ('00000000-0000-4000-8000-000000000004','fake-admin@example.invalid','{"role":"ADMIN","account_type":"ADMIN"}'),
 ('00000000-0000-4000-8000-000000000005','adult@example.invalid','{"role":"PARENT","account_type":"ADULT_LEARNER"}'),
 ('00000000-0000-4000-8000-000000000006','tutor@example.invalid','{"role":"TUTOR"}');
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM user_profiles WHERE id='00000000-0000-4000-8000-000000000004' AND role='PARENT' AND account_type='PARENT') THEN RAISE EXCEPTION 'Signup role sanitisation failed'; END IF;
 IF NOT EXISTS (SELECT 1 FROM parent_profiles p JOIN student_profiles s ON s.parent_id=p.id WHERE p.user_id='00000000-0000-4000-8000-000000000005' AND s.is_self_learner) THEN RAISE EXCEPTION 'Adult learner provisioning failed'; END IF;
 IF NOT EXISTS (SELECT 1 FROM user_profiles WHERE id='00000000-0000-4000-8000-000000000006' AND role='TUTOR' AND account_type='TUTOR') THEN RAISE EXCEPTION 'Tutor signup failed'; END IF;
END $$;
\echo PASS signup role sanitisation and adult/tutor provisioning
SET ROLE anon;
DO $$ DECLARE t text; n bigint; BEGIN
 FOREACH t IN ARRAY ARRAY['support_threads','support_messages','tutor_events','tutor_event_invites','tutor_communications'] LOOP
 EXECUTE format('SELECT count(*) FROM public.%I',t) INTO n;
 IF n<>0 THEN RAISE EXCEPTION 'Anonymous private access: %',t; END IF;
 BEGIN
 EXECUTE format('INSERT INTO public.%I(label) VALUES (%L)',t,'blocked');
 RAISE EXCEPTION 'Anonymous private write allowed: %',t;
 EXCEPTION WHEN insufficient_privilege THEN NULL;
 END;
 END LOOP;
 FOREACH t IN ARRAY ARRAY['curriculum_subjects','curriculum_stages','curriculum_strands','curriculum_modules','curriculum_lessons'] LOOP
 EXECUTE format('SELECT count(*) FROM public.%I',t) INTO n;
 IF n<>1 THEN RAISE EXCEPTION 'Anonymous curriculum read failed: %',t; END IF;
 BEGIN
 EXECUTE format('INSERT INTO public.%I(label) VALUES (%L)',t,'blocked');
 RAISE EXCEPTION 'Anonymous curriculum write allowed: %',t;
 EXCEPTION WHEN insufficient_privilege THEN NULL;
 END;
 END LOOP;
END $$;
RESET ROLE;
\echo PASS anonymous access restrictions
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',false);
DO $$ DECLARE t text; n bigint; BEGIN
 FOREACH t IN ARRAY ARRAY['support_threads','support_messages','tutor_events','tutor_event_invites','tutor_communications'] LOOP
 EXECUTE format('SELECT count(*) FROM public.%I',t) INTO n;
 IF n<>0 THEN RAISE EXCEPTION 'Parent private access: %',t; END IF;
 END LOOP;
 BEGIN
 UPDATE user_profiles SET role='ADMIN' WHERE id=auth.uid();
 RAISE EXCEPTION 'Parent self-promotion allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL;
 END;
 UPDATE user_profiles SET full_name='Updated fixture' WHERE id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Ordinary profile edit blocked'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
DO $$ BEGIN
 IF is_admin() OR EXISTS(SELECT 1 FROM support_threads) THEN RAISE EXCEPTION 'Inactive admin retains privileges'; END IF;
 BEGIN
 UPDATE user_profiles SET is_active=true WHERE id=auth.uid();
 RAISE EXCEPTION 'Inactive admin can self-reactivate';
 EXCEPTION WHEN insufficient_privilege THEN NULL;
 END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
DO $$ BEGIN
 IF NOT is_admin() OR NOT EXISTS(SELECT 1 FROM support_threads) THEN RAISE EXCEPTION 'Active admin access broken'; END IF;
 UPDATE support_threads SET label='handled';
 IF NOT FOUND THEN RAISE EXCEPTION 'Admin support update blocked'; END IF;
 INSERT INTO curriculum_lessons(label) VALUES ('admin fixture');
END $$;
RESET ROLE;
\echo PASS parent and administrator access rules
\echo ALL FIXTURE ASSERTIONS PASSED
