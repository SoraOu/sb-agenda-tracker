-- Proposed schema for the Sessions & Agenda module.
-- Review against the live project schema before running.

create extension if not exists pgcrypto;

create table if not exists public.sb_sessions (
 id uuid primary key default gen_random_uuid(),
 session_number text not null,
 session_type text not null default 'Regular' check (session_type in ('Regular','Special')),
 session_date date not null,
 start_time time,
 venue text,
 presiding_officer text,
 notes text,
 status text not null default 'Draft' check (status in ('Draft','For Approval','Approved','Published')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.sb_agenda_sections (
 id uuid primary key default gen_random_uuid(),
 session_id uuid not null references public.sb_sessions(id) on delete cascade,
 title text not null,
 description text,
 sort_order integer not null default 1,
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);

create table if not exists public.sb_session_agenda_items (
 id uuid primary key default gen_random_uuid(),
 session_id uuid not null references public.sb_sessions(id) on delete cascade,
 section_id uuid not null references public.sb_agenda_sections(id) on delete restrict,
 source_document_id bigint, -- matches public.measures.id (the register table)
 source_register text,
 title text not null,
 description text,
 originating_office text,
 date_received date,
 proposed_action text,
 item_status text not null default 'Listed',
 remarks text,
 sort_order integer not null default 1,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.sb_agenda_item_committees (
 id uuid primary key default gen_random_uuid(),
 agenda_item_id uuid not null references public.sb_session_agenda_items(id) on delete cascade,
 committee_name text not null,
 created_at timestamptz not null default now(),
 unique(agenda_item_id,committee_name)
);

create table if not exists public.sb_agenda_item_actions (
 id uuid primary key default gen_random_uuid(),
 agenda_item_id uuid not null references public.sb_session_agenda_items(id) on delete cascade,
 action text not null,
 action_date date not null default current_date,
 minutes_reference text,
 remarks text,
 next_step text,
 created_at timestamptz not null default now()
);

create index if not exists sb_sessions_date_idx on public.sb_sessions(session_date desc);
create index if not exists sb_agenda_sections_order_idx on public.sb_agenda_sections(session_id,sort_order);
create index if not exists sb_agenda_items_order_idx on public.sb_session_agenda_items(session_id,section_id,sort_order);
create index if not exists sb_agenda_actions_item_idx on public.sb_agenda_item_actions(agenda_item_id,action_date desc);

alter table public.sb_sessions enable row level security;
alter table public.sb_agenda_sections enable row level security;
alter table public.sb_session_agenda_items enable row level security;
alter table public.sb_agenda_item_committees enable row level security;
alter table public.sb_agenda_item_actions enable row level security;

-- Same access model as public.measures ("staff all"): every signed-in user can read and edit.
-- Tighten with role-based policies once the Roles module exists.
do $$ declare t text; begin
  foreach t in array array['sb_sessions','sb_agenda_sections','sb_session_agenda_items','sb_agenda_item_committees','sb_agenda_item_actions'] loop
    execute format('drop policy if exists "staff all" on public.%I',t);
    execute format('create policy "staff all" on public.%I for all to authenticated using (true) with check (true)',t);
  end loop;
end $$;
