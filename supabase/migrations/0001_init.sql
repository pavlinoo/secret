-- =====================================================================
--  Love Confession Website — Supabase schema, RLS & storage
--  Run this ONCE in: Supabase Dashboard → SQL Editor → New query → Run
--  Safe to re-run (idempotent where possible).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. OWNER — exactly one owner account may edit the site
-- ---------------------------------------------------------------------
create table if not exists public.site_owner (
  singleton  boolean primary key default true check (singleton),
  user_id    uuid not null unique references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.site_owner enable row level security;

drop policy if exists "owner reads own row" on public.site_owner;
create policy "owner reads own row" on public.site_owner
  for select to authenticated using (user_id = auth.uid());

-- Is the current request made by the owner?
create or replace function public.is_owner()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.site_owner where user_id = auth.uid());
$$;

-- The first authenticated user who calls this becomes the owner.
-- After that, nobody else can ever claim it.
-- (Disable public sign-ups in Auth settings so only you have an account.)
create or replace function public.claim_ownership()
returns boolean
language plpgsql security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;
  if exists (select 1 from public.site_owner) then
    return exists (select 1 from public.site_owner where user_id = uid);
  end if;
  insert into public.site_owner (user_id) values (uid);
  return true;
end;
$$;
revoke all on function public.claim_ownership() from public, anon;
grant execute on function public.claim_ownership() to authenticated;

-- ---------------------------------------------------------------------
-- 2. CONTENT — draft (owner only) vs published (public read)
-- ---------------------------------------------------------------------
create table if not exists public.site_draft (
  id         text primary key default 'main' check (id = 'main'),
  content    jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_published (
  id           text primary key default 'main' check (id = 'main'),
  content      jsonb not null,
  published_at timestamptz not null default now()
);

create table if not exists public.site_revisions (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('draft', 'publish')),
  label      text,
  content    jsonb not null,
  created_at timestamptz not null default now()
);

-- Files referenced by the published version (used by storage policy)
create table if not exists public.published_media (
  path text primary key
);

alter table public.site_draft      enable row level security;
alter table public.site_published  enable row level security;
alter table public.site_revisions  enable row level security;
alter table public.published_media enable row level security;

-- Draft: owner only
drop policy if exists "draft owner select" on public.site_draft;
drop policy if exists "draft owner insert" on public.site_draft;
drop policy if exists "draft owner update" on public.site_draft;
drop policy if exists "draft owner delete" on public.site_draft;
create policy "draft owner select" on public.site_draft
  for select to authenticated using (public.is_owner());
create policy "draft owner insert" on public.site_draft
  for insert to authenticated with check (public.is_owner());
create policy "draft owner update" on public.site_draft
  for update to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "draft owner delete" on public.site_draft
  for delete to authenticated using (public.is_owner());

-- Published: everyone can read; NOBODY writes directly
-- (writes happen only through publish_site(), which checks ownership)
drop policy if exists "published public read" on public.site_published;
create policy "published public read" on public.site_published
  for select to anon, authenticated using (true);

-- Revisions: owner only
drop policy if exists "revisions owner select" on public.site_revisions;
drop policy if exists "revisions owner insert" on public.site_revisions;
drop policy if exists "revisions owner delete" on public.site_revisions;
create policy "revisions owner select" on public.site_revisions
  for select to authenticated using (public.is_owner());
create policy "revisions owner insert" on public.site_revisions
  for insert to authenticated with check (public.is_owner());
create policy "revisions owner delete" on public.site_revisions
  for delete to authenticated using (public.is_owner());

-- published_media: no direct access at all (only via functions below)

create or replace function public.is_published_media(p_path text)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.published_media where path = p_path);
$$;

-- ---------------------------------------------------------------------
-- 3. PUBLISH — copy draft → published, snapshot a revision,
--    and whitelist the media files the public version uses.
-- ---------------------------------------------------------------------
create or replace function public.publish_site(p_label text default null)
returns timestamptz
language plpgsql security definer
set search_path = public
as $$
declare
  c  jsonb;
  ts timestamptz := now();
begin
  if not public.is_owner() then
    raise exception 'Only the owner can publish' using errcode = '42501';
  end if;

  select content into c from public.site_draft where id = 'main';
  if c is null then
    raise exception 'Nothing to publish yet — save a draft first';
  end if;

  insert into public.site_published (id, content, published_at)
  values ('main', c, ts)
  on conflict (id) do update
    set content = excluded.content, published_at = excluded.published_at;

  insert into public.site_revisions (kind, label, content)
  values ('publish', coalesce(nullif(p_label, ''), 'Published'), c);

  delete from public.published_media where true;
  insert into public.published_media (path)
  select distinct p from (
    select jsonb_array_elements(coalesce(c -> 'photos', '[]'::jsonb)) ->> 'path' as p
    union all select c #>> '{question,heroImagePath}'
    union all select c #>> '{music,path}'
  ) s
  where p is not null and p <> ''
  on conflict do nothing;

  -- keep the newest 60 revisions
  delete from public.site_revisions
  where id not in (select id from public.site_revisions order by id desc limit 60);

  return ts;
end;
$$;
revoke all on function public.publish_site(text) from public, anon;
grant execute on function public.publish_site(text) to authenticated;

-- Take the site offline (visitors see a "coming soon" screen)
create or replace function public.unpublish_site()
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if not public.is_owner() then
    raise exception 'Only the owner can unpublish' using errcode = '42501';
  end if;
  delete from public.site_published where id = 'main';
  delete from public.published_media where true;
end;
$$;
revoke all on function public.unpublish_site() from public, anon;
grant execute on function public.unpublish_site() to authenticated;

-- ---------------------------------------------------------------------
-- 4. STORAGE — private bucket "media"
--    • owner: full access
--    • public: can only read files used by the PUBLISHED version
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', false, 26214400,  -- 25 MB
  array[
    'image/jpeg', 'image/png', 'image/webp',
    'audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac',
    'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/webm'
  ]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media owner select" on storage.objects;
drop policy if exists "media owner insert" on storage.objects;
drop policy if exists "media owner update" on storage.objects;
drop policy if exists "media owner delete" on storage.objects;
drop policy if exists "media public read published" on storage.objects;

create policy "media owner select" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and public.is_owner());
create policy "media owner insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.is_owner());
create policy "media owner update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.is_owner())
  with check (bucket_id = 'media' and public.is_owner());
create policy "media owner delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and public.is_owner());

create policy "media public read published" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'media' and public.is_published_media(name));
