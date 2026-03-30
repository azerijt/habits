create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  total_streak_points integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists habits (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  cadence text not null check (cadence in ('daily', 'specific_days', 'weekly')),
  days_of_week integer[] not null default '{}',
  target_per_week integer not null default 1,
  completion_dates date[] not null default '{}',
  created_at timestamptz not null default now()
);
