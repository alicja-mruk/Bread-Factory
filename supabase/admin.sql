alter table public.profiles add column if not exists is_admin boolean not null default false;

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

update public.profiles
set is_admin = true
where id = (select id from auth.users where email = 'test@gmail.com');
