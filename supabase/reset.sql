drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop function if exists public.is_admin();

drop policy if exists "bread-photos: owner read" on storage.objects;
drop policy if exists "bread-photos: owner insert" on storage.objects;
drop policy if exists "bread-photos: owner delete" on storage.objects;
drop policy if exists "bread-photos: shared read" on storage.objects;
drop policy if exists "bread-photos: admin read" on storage.objects;

drop table if exists public.starter_feedings cascade;
drop table if exists public.starters cascade;
drop table if exists public.bread_photos cascade;
drop table if exists public.breads cascade;
drop table if exists public.profiles cascade;
