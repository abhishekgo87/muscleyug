-- Google accounts have no password. Existing email accounts keep theirs.
alter table public.users alter column password drop not null;
alter table public.users add column google_id text unique;

-- Until 006 runs, the public key can still insert users. It must not be able to set google_id,
-- or a stranger could tie their own Google account to someone else's email.
revoke insert on public.users from anon, authenticated;
grant insert (id, name, email, password, created_at) on public.users to anon;

create table public.profiles (
  user_id uuid primary key references public.users (id) on delete cascade,
  goal text not null check (goal in ('physique', 'gym', 'home', 'hybrid')),
  days_per_week smallint not null check (days_per_week between 2 and 6),
  language text not null check (language in ('hi', 'en')),
  membership jsonb,
  updated_at timestamptz not null default now()
);

-- The phone creates the id, so a workout saved offline can be sent twice without duplicating.
-- user_id is part of the key, so one user can never overwrite another user's workout.
create table public.workout_logs (
  user_id uuid not null references public.users (id) on delete cascade,
  id uuid not null,
  workout_id text not null,
  performed_at timestamptz not null,
  duration_seconds integer not null check (duration_seconds >= 0),
  exercises jsonb not null,
  primary key (user_id, id)
);

create index workout_logs_user_date on public.workout_logs (user_id, performed_at desc);

-- No policies: only the backend (service_role) can reach these tables.
alter table public.profiles enable row level security;
alter table public.workout_logs enable row level security;
grant select, insert, update, delete on public.profiles, public.workout_logs to service_role;
