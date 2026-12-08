-- =============================================================================
-- CAREER COMPASS — PostgreSQL + Supabase Schema & Row Level Security (RLS)
-- "Discover Your Potential. Navigate Your Future."
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. USERS (mirrors auth.users with role-based permissions)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'admin'
  );
$$;

-- 2. STUDENT PROFILES
create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references public.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  academic_qualification text not null default '',
  academic_stream text not null default 'cs-it',
  course text not null default '',
  specialization text not null default '',
  current_year text not null default '',
  graduation_year text not null default '',
  skills text[] not null default '{}',
  interests text[] not null default '{}',
  preferred_location text not null default '',
  career_goals text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. ACADEMIC STREAMS & COURSES (Public read, Admin write)
create table if not exists public.academic_streams (
  id text primary key,
  name text not null,
  slug text not null,
  description text not null,
  icon text not null,
  color text not null
);

create table if not exists public.courses (
  id text primary key,
  stream_id text not null references public.academic_streams(id) on delete cascade,
  stream_name text not null,
  name text not null,
  degree_level text not null,
  duration text not null,
  overview text not null,
  top_skills text[] not null default '{}'
);

-- 4. CATALOG TABLES (Public read, Admin write)
create table if not exists public.careers (
  id text primary key,
  title text not null,
  stream_id text not null,
  stream_name text not null,
  courses text[] not null default '{}',
  industry text not null,
  description text not null,
  responsibilities text[] not null default '{}',
  qualifications text[] not null default '{}',
  technical_skills text[] not null default '{}',
  soft_skills text[] not null default '{}',
  salary_range text not null,
  entry_salary text not null,
  experienced_salary text not null,
  min_salary_lpa numeric not null default 0,
  max_salary_lpa numeric not null default 0,
  future_scope text not null,
  industry_demand text not null default 'High',
  career_growth text not null,
  workplace_environment text not null,
  advantages text[] not null default '{}',
  challenges text[] not null default '{}',
  best_companies text[] not null default '{}',
  recommended_certifications text[] not null default '{}',
  locations text[] not null default '{}',
  verification_status text not null default 'verified'
);

create table if not exists public.companies (
  id text primary key,
  name text not null,
  logo_text text not null,
  logo_color text not null,
  industry text not null,
  streams text[] not null default '{}',
  description text not null,
  website text not null,
  locations text[] not null default '{}',
  workplace_environment text not null,
  available_roles text[] not null default '{}',
  required_qualifications text[] not null default '{}',
  required_skills text[] not null default '{}',
  internship_programs text[] not null default '{}',
  application_url text not null,
  verification_status text not null default 'verified'
);

create table if not exists public.jobs (
  id text primary key,
  title text not null,
  company_id text not null,
  company_name text not null,
  stream_id text not null,
  courses text[] not null default '{}',
  description text not null,
  qualifications text[] not null default '{}',
  required_skills text[] not null default '{}',
  salary_range text not null,
  location text not null,
  work_mode text not null,
  experience text not null,
  application_url text not null,
  posted_label text not null,
  verification_status text not null default 'sample',
  sample_notice text
);

create table if not exists public.internships (
  id text primary key,
  title text not null,
  company_name text not null,
  stream_id text not null,
  eligible_courses text[] not null default '{}',
  required_skills text[] not null default '{}',
  compensation text not null,
  stipend_label text not null,
  location text not null,
  duration text not null,
  deadline text not null,
  application_url text not null,
  description text not null,
  verification_status text not null default 'sample',
  sample_notice text
);

create table if not exists public.skill_assessments (
  id text primary key,
  stream_id text not null,
  stream_name text not null,
  title text not null,
  description text not null,
  duration_minutes int not null default 12,
  questions jsonb not null default '[]'::jsonb
);

create table if not exists public.learning_resources (
  id text primary key,
  title text not null,
  provider text not null,
  platform text not null,
  type text not null,
  stream_ids text[] not null default '{}',
  duration text not null,
  difficulty text not null,
  cost text not null,
  is_free boolean not null default true,
  skills_covered text[] not null default '{}',
  url text not null,
  description text not null
);

create table if not exists public.career_roadmaps (
  id text primary key,
  stream_id text not null,
  course_name text not null,
  career_goal text not null,
  summary text not null,
  steps jsonb not null default '[]'::jsonb
);

-- 5. PRIVATE STUDENT RECORDS (Strictly isolated per user_id via RLS)
create table if not exists public.assessment_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  assessment_id text not null,
  stream_id text not null,
  stream_name text not null,
  overall_score int not null,
  total_questions int not null,
  percentage numeric not null,
  dimension_scores jsonb not null default '[]'::jsonb,
  strengths text[] not null default '{}',
  weaknesses text[] not null default '{}',
  suggestions text[] not null default '{}',
  recommended_careers text[] not null default '{}',
  recommended_learning text[] not null default '{}',
  completed_at timestamptz not null default now()
);

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references public.users(id) on delete cascade,
  template text not null default 'executive-navy',
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  job_id text not null,
  saved_at timestamptz not null default now(),
  unique (user_id, job_id)
);

create table if not exists public.saved_internships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  internship_id text not null,
  status text not null default 'Saved' check (status in ('Saved', 'Applied', 'Interviewing', 'Offered')),
  updated_at timestamptz not null default now(),
  unique (user_id, internship_id)
);

create table if not exists public.search_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  keywords text not null,
  category text not null default 'All',
  action_type text not null default 'search',
  selected_course text,
  target_id text,
  target_title text,
  target_route text not null default 'careers',
  created_at timestamptz not null default now()
);

create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  resource_id text not null,
  completed_at timestamptz not null default now(),
  unique (user_id, resource_id)
);

create table if not exists public.roadmap_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  roadmap_id text not null,
  completed_step_ids text[] not null default '{}',
  updated_at timestamptz not null default now(),
  unique (user_id, roadmap_id)
);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================
alter table public.users enable row level security;
alter table public.student_profiles enable row level security;
alter table public.academic_streams enable row level security;
alter table public.courses enable row level security;
alter table public.careers enable row level security;
alter table public.companies enable row level security;
alter table public.jobs enable row level security;
alter table public.internships enable row level security;
alter table public.skill_assessments enable row level security;
alter table public.learning_resources enable row level security;
alter table public.career_roadmaps enable row level security;
alter table public.assessment_results enable row level security;
alter table public.resumes enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.saved_internships enable row level security;
alter table public.search_history enable row level security;
alter table public.learning_progress enable row level security;
alter table public.roadmap_progress enable row level security;

-- Users & Student Profiles
create policy "Users view own record or admin" on public.users
  for select using (auth.uid() = id or public.is_admin());
create policy "Users insert own record" on public.users
  for insert with check (auth.uid() = id);

create policy "Students manage own profile or admin" on public.student_profiles
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Catalog Tables: Public read, Admin write
create policy "Public read streams" on public.academic_streams for select using (true);
create policy "Admin write streams" on public.academic_streams for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read courses" on public.courses for select using (true);
create policy "Admin write courses" on public.courses for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read careers" on public.careers for select using (true);
create policy "Admin write careers" on public.careers for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read companies" on public.companies for select using (true);
create policy "Admin write companies" on public.companies for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read jobs" on public.jobs for select using (true);
create policy "Admin write jobs" on public.jobs for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read internships" on public.internships for select using (true);
create policy "Admin write internships" on public.internships for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read assessments" on public.skill_assessments for select using (true);
create policy "Admin write assessments" on public.skill_assessments for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read learning" on public.learning_resources for select using (true);
create policy "Admin write learning" on public.learning_resources for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read roadmaps" on public.career_roadmaps for select using (true);
create policy "Admin write roadmaps" on public.career_roadmaps for all using (public.is_admin()) with check (public.is_admin());

-- Strictly Private Student Data (Only owner user_id; admins can also inspect analytics if needed)
create policy "Own assessment results" on public.assessment_results
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Own resumes" on public.resumes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Own saved jobs" on public.saved_jobs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Own saved internships" on public.saved_internships
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Own search history" on public.search_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Own learning progress" on public.learning_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Own roadmap progress" on public.roadmap_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Optional Storage bucket for exported PDFs / student avatars
insert into storage.buckets (id, name, public)
values ('student-assets', 'student-assets', false)
on conflict (id) do nothing;
