-- The backend is moving from the anon key to the secret (service_role) key.
-- New Supabase projects do not grant table access to service_role automatically.
grant select, insert, update, delete on public.users to service_role;
