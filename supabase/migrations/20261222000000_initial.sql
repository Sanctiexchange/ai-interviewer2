create extension if not exists "pgcrypto";

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  retention_days integer not null default 365,
  created_at timestamptz not null default now()
);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid not null references organizations(id),
  role text not null check (role in ('admin','reviewer','candidate')),
  display_name text
);

create table role_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  name text not null,
  description text not null,
  competencies jsonb not null,
  version integer not null default 1,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  role_version_id uuid not null references role_versions(id),
  candidate_email text not null,
  token text not null unique,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create table interviews (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  role_version_id uuid not null references role_versions(id),
  candidate_name text not null,
  consent_recording boolean not null default false,
  status text not null check (status in ('in_progress','completed','deleted')),
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create table transcript_turns (
  id uuid primary key default gen_random_uuid(),
  interview_id uuid not null references interviews(id) on delete cascade,
  turn_number integer not null,
  question text not null,
  answer text not null,
  transcription_confidence numeric,
  created_at timestamptz not null default now(),
  unique (interview_id, turn_number)
);

create table assessments (
  id uuid primary key default gen_random_uuid(),
  interview_id uuid not null references interviews(id) on delete cascade,
  rubric_version text not null,
  result jsonb not null,
  model_name text,
  created_at timestamptz not null default now()
);

create table review_history (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references assessments(id) on delete cascade,
  reviewer_id uuid not null references profiles(id),
  corrections jsonb not null,
  reviewed_at timestamptz not null default now()
);

create table deletion_requests (
  id uuid primary key default gen_random_uuid(),
  interview_id uuid not null references interviews(id),
  requested_by uuid not null references profiles(id),
  reason text,
  requested_at timestamptz not null default now(),
  completed_at timestamptz
);

alter table organizations enable row level security;
alter table profiles enable row level security;
alter table role_versions enable row level security;
alter table invitations enable row level security;
alter table interviews enable row level security;
alter table transcript_turns enable row level security;
alter table assessments enable row level security;
alter table review_history enable row level security;
alter table deletion_requests enable row level security;

create policy "organization member read roles"
on role_versions for select
using (organization_id = (select organization_id from profiles where id = auth.uid()));

create policy "admin manages roles"
on role_versions for all
using (
  organization_id = (select organization_id from profiles where id = auth.uid())
  and (select role from profiles where id = auth.uid()) = 'admin'
);

create policy "organization member read interviews"
on interviews for select
using (organization_id = (select organization_id from profiles where id = auth.uid()));

create policy "candidate or staff interview access"
on transcript_turns for select
using (
  exists (
    select 1 from interviews i
    join profiles p on p.organization_id = i.organization_id
    where i.id = transcript_turns.interview_id
      and p.id = auth.uid()
  )
);
