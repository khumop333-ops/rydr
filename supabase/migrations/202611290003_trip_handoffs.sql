create table public.trip_handoffs (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 trip_id uuid references public.trip_quotes(id) on delete set null, provider text not null, service_name text not null,
 origin jsonb not null, destination jsonb not null, quoted_fare_zar numeric(10,2) not null,
 actual_fare_zar numeric(10,2), price_delta_zar numeric(10,2), currency text not null default 'ZAR' check(currency='ZAR'),
 eta_pickup_mins integer, estimated_arrival_time text, distance_km numeric(8,2), duration_mins integer,
 handoff_status text not null default 'prepared' check(handoff_status in ('prepared','launched','returned','confirmed','abandoned')),
 launched_at timestamptz, confirmed_at timestamptz, created_at timestamptz not null default now()
);
create index trip_handoffs_user_created_idx on public.trip_handoffs(user_id,created_at desc);
alter table public.trip_handoffs enable row level security;
create policy "handoffs own read" on public.trip_handoffs for select using(auth.uid()=user_id);
create policy "handoffs own insert" on public.trip_handoffs for insert with check(auth.uid()=user_id);
create policy "handoffs own update" on public.trip_handoffs for update using(auth.uid()=user_id) with check(auth.uid()=user_id);
alter table public.trip_quotes add column if not exists actual_fare_zar numeric(10,2), add column if not exists handoff_status text, add column if not exists launched_at timestamptz, add column if not exists confirmed_at timestamptz;
