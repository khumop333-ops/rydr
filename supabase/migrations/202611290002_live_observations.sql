create table public.observed_quotes (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references auth.users(id) on delete cascade,
  provider text not null check(provider in ('uber','bolt','indrive','local')),
  service text not null,
  origin_label text not null,
  origin_lat double precision not null,
  origin_lng double precision not null,
  dest_label text not null,
  dest_lat double precision not null,
  dest_lng double precision not null,
  fare_min_zar numeric(10,2) not null check(fare_min_zar > 0),
  fare_max_zar numeric(10,2) check(fare_max_zar >= fare_min_zar),
  pickup_mins integer not null check(pickup_mins between 1 and 120),
  observed_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '45 minutes'),
  source text not null default 'operator_observed' check(source in ('operator_observed','community_observed','official_partner')),
  is_verified boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);
create index observed_quotes_route_idx on public.observed_quotes(provider, observed_at desc);
create index observed_quotes_geo_idx on public.observed_quotes(origin_lat,origin_lng,dest_lat,dest_lng);
alter table public.observed_quotes enable row level security;
create policy "fresh observations public read" on public.observed_quotes for select using (expires_at > now());
create policy "authenticated submit observations" on public.observed_quotes for insert to authenticated with check(auth.uid() = submitted_by);
create policy "submitter update observations" on public.observed_quotes for update to authenticated using(auth.uid()=submitted_by) with check(auth.uid()=submitted_by);
alter publication supabase_realtime add table public.observed_quotes;
