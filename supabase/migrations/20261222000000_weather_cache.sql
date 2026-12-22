-- PARKED – use at launch
-- Weather cache table for /contact Section 1 (Faridabad)
create table if not exists public.weather_cache (
  id text primary key,
  kind text not null,
  temp_c numeric not null,
  label text,
  fetched_at timestamptz not null default now()
);

alter table public.weather_cache enable row level security;

-- Public read-only access; writes happen exclusively via service role in the Edge Function
create policy "Allow public read access to weather_cache"
  on public.weather_cache
  for select
  using (true);
