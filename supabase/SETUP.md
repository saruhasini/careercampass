# Connecting Career Compass to Supabase & PostgreSQL

Career Compass runs in **Local Demo Mode** out of the box when no Supabase credentials are configured, persisting student profiles, search history, saved jobs, internship trackers, skill assessment results, roadmaps, resumes, and admin catalog additions per account in browser storage.

## Steps to Connect Live Supabase & PostgreSQL
1. Create a free project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (never put `service_role` keys in `VITE_*` variables).
3. Run [`supabase/schema.sql`](./schema.sql) in your Supabase **SQL Editor** to create all tables, Storage bucket, and Row Level Security (RLS) policies.
4. *(Optional)* Promote an account to Administrator in SQL Editor:
   ```sql
   update public.users set role = 'admin' where email = 'your-email@example.com';
   ```
5. Sign in as Admin and click **Sync Starter Catalog to Supabase** in the Admin Dashboard to populate streams, courses, careers, companies, jobs, internships, assessments, learning resources, and roadmaps into PostgreSQL.
6. *(Optional)* To enable live AI-assisted resume writing, deploy a Supabase Edge Function or backend proxy and set `VITE_AI_ASSISTANT_ENDPOINT` in `.env`. Without it, the Resume Builder uses course-aware smart templates cleanly without exposing any secret API keys.
