-- Smulweek: plak dit in Supabase → SQL Editor → New query, en klik "Run".

-- 1. Eén tabel met één rij voor het hele gezin
create table if not exists public.smulweek (
  id          text primary key,
  state       jsonb not null default '{}'::jsonb,
  version     integer not null default 0,
  updated_at  timestamptz not null default now()
);

-- 2. Beveiliging: enkel aangemelde gebruikers mogen lezen en schrijven.
--    (Nieuwe aanmeldingen zet je uit in Authentication, zodat enkel jullie twee binnen kunnen.)
alter table public.smulweek enable row level security;

drop policy if exists "gezin leest en schrijft" on public.smulweek;
create policy "gezin leest en schrijft" on public.smulweek
  for all to authenticated using (true) with check (true);

grant select, insert, update on public.smulweek to authenticated;
revoke all on public.smulweek from anon;

-- 3. Live bijwerken: als de ene iets afvinkt, ziet de andere het meteen
alter publication supabase_realtime add table public.smulweek;

-- 4. Startrij (de app vult de gerechten zelf in bij de eerste keer openen)
insert into public.smulweek (id) values ('gezin') on conflict (id) do nothing;
