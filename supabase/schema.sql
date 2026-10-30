create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.breads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  parent_id uuid references public.breads(id) on delete set null,
  title text not null,
  baked_on date not null default current_date,
  bread_type text,
  flour text,
  weight_g integer,
  dough_weight_g integer,
  hydration_pct numeric(5,1),
  starter text,
  preferment_pct numeric(5,1),
  ingredients jsonb not null default '[]'::jsonb,
  process text,
  dough_temp_c numeric(4,1),
  autolyse_min integer,
  bulk_hours numeric(4,1),
  bulk_temp_c numeric(4,1),
  folds integer,
  proof_hours numeric(4,1),
  proof_cold boolean not null default false,
  oven_temp_c integer,
  bake_minutes integer,
  bake_vessel text,
  steam boolean not null default false,
  internal_temp_c integer,
  notes text,
  rating integer check (rating between 1 and 5),
  crumb_rating integer check (crumb_rating between 1 and 5),
  crust_rating integer check (crust_rating between 1 and 5),
  flavor_rating integer check (flavor_rating between 1 and 5),
  spring_rating integer check (spring_rating between 1 and 5),
  aroma_rating integer check (aroma_rating between 1 and 5),
  favorite boolean not null default false,
  tags text[] not null default '{}',
  shared boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.bread_photos (
  id uuid primary key default gen_random_uuid(),
  bread_id uuid not null references public.breads(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  path text not null,
  position integer not null default 0,
  kind text check (kind in ('dough', 'loaf', 'crumb', 'crust', 'other')),
  created_at timestamptz not null default now()
);

create table public.starters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  flour text,
  hydration_pct numeric(5,1),
  note text,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.starter_feedings (
  id uuid primary key default gen_random_uuid(),
  starter_id uuid not null references public.starters(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  fed_at timestamptz not null default now(),
  starter_g numeric(7,1),
  flour_g numeric(7,1),
  water_g numeric(7,1),
  note text
);

create index breads_user_baked_idx on public.breads (user_id, baked_on desc);
create index breads_parent_idx on public.breads (parent_id);
create index breads_shared_idx on public.breads (shared) where shared;
create index bread_photos_bread_idx on public.bread_photos (bread_id, position);
create index bread_photos_user_idx on public.bread_photos (user_id);
create index starters_user_idx on public.starters (user_id);
create index starter_feedings_starter_idx on public.starter_feedings (starter_id, fed_at desc);
create index starter_feedings_user_idx on public.starter_feedings (user_id);

alter table public.profiles enable row level security;
alter table public.breads enable row level security;
alter table public.bread_photos enable row level security;
alter table public.starters enable row level security;
alter table public.starter_feedings enable row level security;

create policy "profiles: signed-in read" on public.profiles
  for select using ((select auth.uid()) is not null);
create policy "profiles: owner write" on public.profiles
  for all using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "breads: owner all" on public.breads
  for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "breads: shared read" on public.breads
  for select using (shared and (select auth.uid()) is not null);

create policy "photos: owner all" on public.bread_photos
  for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "photos: shared read" on public.bread_photos
  for select using (
    exists (select 1 from public.breads b where b.id = bread_id and b.shared)
    and (select auth.uid()) is not null
  );

create policy "starters: owner all" on public.starters
  for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "starter feedings: owner all" on public.starter_feedings
  for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bread-photos', 'bread-photos', false, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "bread-photos: owner read" on storage.objects
  for select using (
    bucket_id = 'bread-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "bread-photos: owner insert" on storage.objects
  for insert with check (
    bucket_id = 'bread-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "bread-photos: owner delete" on storage.objects
  for delete using (
    bucket_id = 'bread-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "bread-photos: shared read" on storage.objects
  for select using (
    bucket_id = 'bread-photos'
    and (select auth.uid()) is not null
    and exists (
      select 1 from public.bread_photos p
      join public.breads b on b.id = p.bread_id
      where p.path = name and b.shared
    )
  );

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (id, display_name)
select id, split_part(email, '@', 1) from auth.users
on conflict (id) do nothing;

revoke insert, update on public.profiles from anon, authenticated;
grant update (display_name) on public.profiles to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = (select auth.uid())), false)
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "breads: admin read" on public.breads;
create policy "breads: admin read" on public.breads
  for select using (public.is_admin());

drop policy if exists "photos: admin read" on public.bread_photos;
create policy "photos: admin read" on public.bread_photos
  for select using (public.is_admin());

drop policy if exists "bread-photos: admin read" on storage.objects;
create policy "bread-photos: admin read" on storage.objects
  for select using (bucket_id = 'bread-photos' and public.is_admin());

