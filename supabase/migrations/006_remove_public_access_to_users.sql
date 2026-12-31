-- RUN THIS ONLY AFTER the server is using the secret (service_role) key in SUPABASE_KEY.
-- With the anon key, signup stops working once this has run.
drop policy if exists "Allow public signup" on public.users;
revoke all on public.users from anon, authenticated;
