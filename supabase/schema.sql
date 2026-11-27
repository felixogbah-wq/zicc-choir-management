-- Run this entire file in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.members(id uuid primary key default gen_random_uuid(),name text not null,section text not null default 'Other',created_at timestamptz not null default now());
create table if not exists public.songs(id uuid primary key default gen_random_uuid(),title text not null,created_at timestamptz not null default now());
create table if not exists public.hymns(id uuid primary key default gen_random_uuid(),title text not null,created_at timestamptz not null default now());
create table if not exists public.events(id uuid primary key default gen_random_uuid(),name text not null,event_date date not null default current_date,event_time text,place text,created_at timestamptz not null default now());
create table if not exists public.followups(id uuid primary key default gen_random_uuid(),member_id uuid references public.members(id) on delete set null,reason text not null,created_at timestamptz not null default now());
create table if not exists public.notes(id uuid primary key default gen_random_uuid(),body text not null,created_at timestamptz not null default now());
create table if not exists public.attendance(id uuid primary key default gen_random_uuid(),member_id uuid not null references public.members(id) on delete cascade,service_date date not null default current_date,created_at timestamptz not null default now(),unique(member_id,service_date));
alter table public.members enable row level security;
alter table public.songs enable row level security;
alter table public.hymns enable row level security;
alter table public.events enable row level security;
alter table public.followups enable row level security;
alter table public.notes enable row level security;
alter table public.attendance enable row level security;
-- Authenticated choir leaders can collaborate. Only create accounts for authorized leaders.
do $$ declare t text; begin foreach t in array array['members','songs','hymns','events','followups','notes','attendance'] loop
 execute format('drop policy if exists "authenticated choir leaders" on public.%I',t);
 execute format('create policy "authenticated choir leaders" on public.%I for all to authenticated using (true) with check (true)',t);
end loop; end $$;
