-- Run once in Supabase SQL Editor (after schema.sql). Tables for Signed Resolutions, Municipal Ordinances, Audit Trail and Settings.
create extension if not exists pgcrypto;

create table if not exists public.sb_issuances (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('resolution','ordinance')),
  number text not null,
  title text not null,
  date_approved date,                 -- resolutions: date approved; ordinances: date enacted
  date_signed date,                   -- resolutions only
  source_document_id bigint,          -- optional link to public.measures.id
  release_status text,                -- resolutions: For Signature / Signed / Signed / Released / Archived
  sp_review_status text,              -- ordinances: Not applicable / For Submission to SP / Under SP Review / Approved by SP / Returned by SP
  publication text,                   -- ordinances: publication / posting
  remarks text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Resolutions: Signed and Received by (one entry per person) and a link to the file.
alter table public.sb_issuances add column if not exists signers jsonb not null default '[]'::jsonb;  -- [{"name":"…","date":"YYYY-MM-DD"}]
alter table public.sb_issuances add column if not exists link text;
create index if not exists sb_issuances_kind_idx on public.sb_issuances(kind, date_approved desc);

create table if not exists public.sb_audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_email text,
  action text not null,
  record_ref text,
  details text
);
create index if not exists sb_audit_log_at_idx on public.sb_audit_log(at desc);

create table if not exists public.sb_settings (key text primary key, value text);

alter table public.sb_issuances enable row level security;
alter table public.sb_audit_log enable row level security;
alter table public.sb_settings enable row level security;

-- Same access model as public.measures: every signed-in user can read and edit.
drop policy if exists "staff all" on public.sb_issuances;
create policy "staff all" on public.sb_issuances for all to authenticated using (true) with check (true);
drop policy if exists "staff all" on public.sb_settings;
create policy "staff all" on public.sb_settings for all to authenticated using (true) with check (true);
-- Audit log: read and add only. Entries cannot be edited or deleted from the app.
drop policy if exists "staff read" on public.sb_audit_log;
create policy "staff read" on public.sb_audit_log for select to authenticated using (true);
drop policy if exists "staff add" on public.sb_audit_log;
create policy "staff add" on public.sb_audit_log for insert to authenticated with check (true);
