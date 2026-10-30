-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.

create table if not exists public.breads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  baked_on date not null default current_date,
  flour text,                       -- e.g. "T65 wheat 80% + rye 20%"
  weight_g integer,                 -- final weight of the loaf
  hydration_pct numeric(5,1),       -- baker's percentage
  starter text,                     -- levain / yeast / sourdough details
  ingredients jsonb not null default '[]'::jsonb,  -- [{ "name": "Water", "grams": 700 }]
  process text,                     -- fermentation, shaping, proofing notes
  oven_temp_c integer,
  bake_minutes integer,
  notes text,
  rating integer check (rating between 1 and 5),
  crumb_rating integer check (crumb_rating between 1 and 5),
  crust_rating integer check (crust_rating between 1 and 5),
  flavor_rating integer check (flavor_rating between 1 and 5),
  created_at timestamptz not null default now()
);

create table if not exists public.bread_photos (
  id uuid primary key default gen_random_uuid(),
  bread_id uuid not null references public.breads(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  path text not null,               -- object path inside the bread-photos bucket
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists breads_user_baked_idx on public.breads (user_id, baked_on desc);
create index if not exists bread_photos_bread_idx on public.bread_photos (bread_id, position);
create index if not exists bread_photos_user_idx on public.bread_photos (user_id);

alter table public.breads enable row level security;
alter table public.bread_photos enable row level security;

-- Every user only sees and edits their own breads.
-- (To let all bakers see each other's breads, add read-only policies at the bottom of this file:
--  create policy "breads: all read" on public.breads for select using (auth.uid() is not null);
--  create policy "photos: all read" on public.bread_photos for select using (auth.uid() is not null);
--  create policy "bread-photos: all read" on storage.objects for select
--    using (bucket_id = 'bread-photos' and auth.uid() is not null);
-- Editing and deleting stay limited to the owner.)
create policy "breads: owner all" on public.breads
  for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "photos: owner all" on public.bread_photos
  for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Private storage bucket for the photos (max 10 MB per file, images only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bread-photos', 'bread-photos', false, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Files live under "<user id>/<bread id>/<file>", so the first folder must be the user's id.
create policy "bread-photos: owner read" on storage.objects
  for select using (bucket_id = 'bread-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "bread-photos: owner insert" on storage.objects
  for insert with check (bucket_id = 'bread-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "bread-photos: owner delete" on storage.objects
  for delete using (bucket_id = 'bread-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Detailed baking parameters (baker's practice: formula, fermentation, bake, evaluation).
-- Safe to run on a database that already has the tables above.
alter table public.breads
  add column if not exists bread_type text,                 -- sourdough, yeasted, rye ...
  add column if not exists preferment_pct numeric(5,1),     -- levain / poolish as % of flour
  add column if not exists dough_temp_c numeric(4,1),       -- dough temperature after mixing (target 24-26)
  add column if not exists autolyse_min integer,
  add column if not exists bulk_hours numeric(4,1),
  add column if not exists bulk_temp_c numeric(4,1),
  add column if not exists folds integer,                   -- number of stretch & folds
  add column if not exists proof_hours numeric(4,1),
  add column if not exists proof_cold boolean not null default false,  -- retarded in the fridge
  add column if not exists steam boolean not null default false,
  add column if not exists bake_vessel text,                -- dutch_oven, stone, steel, tin ...
  add column if not exists internal_temp_c integer,         -- core temperature after baking
  add column if not exists dough_weight_g integer,          -- weight before baking (bake loss = vs weight_g)
  add column if not exists spring_rating integer check (spring_rating between 1 and 5),
  add column if not exists aroma_rating integer check (aroma_rating between 1 and 5);
