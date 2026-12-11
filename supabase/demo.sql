-- DEMO DATA (sample only). Run after schema.sql + seed.sql. Safe to re-run.
-- 1) Create the demo account (sign up in the app, or Supabase > Authentication > Add user).
-- 2) Put its email below and set DEMO_EMAIL / DEMO_PASSWORD in .env.local (+ Vercel).
select public.seed_demo('demo@example.com');   -- <<< CHANGE ME
