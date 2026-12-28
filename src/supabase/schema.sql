
-- Canonical bootstrap schema for The Bride Online Radio.
-- Designed for a new Supabase project. Existing deployments should apply
-- versioned migrations instead of re-running this file.
create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  bio text,
  role text not null default 'member' check (role in ('member','admin','editor','moderator','prayer_team')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.broadcast_settings (
  id boolean primary key default true check (id = true),
  display_name text not null default 'In His Presence',
  stream_url text,
  is_live boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
insert into public.broadcast_settings (id) values (true) on conflict (id) do nothing;

create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function private.handle_new_user();

create or replace function private.has_staff_role(_roles text[])
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = any (_roles));
$$;
revoke all on function private.has_staff_role(text[]) from public, anon;
grant execute on function private.has_staff_role(text[]) to authenticated;

create or replace function private.prevent_profile_role_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.role is distinct from old.role and (select auth.uid()) is not null then
    raise exception 'Profile roles can only be assigned through trusted administration.';
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_role_guard on public.profiles;
create trigger profiles_role_guard before update of role on public.profiles
for each row execute function private.prevent_profile_role_change();

alter table public.profiles enable row level security;
drop policy if exists "Members can read their own profile" on public.profiles;
create policy "Members can read their own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "Members can update their own profile" on public.profiles;
create policy "Members can update their own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists "Staff can read all profiles" on public.profiles;
create policy "Staff can read all profiles" on public.profiles for select to authenticated using (private.has_staff_role(array['admin']));
revoke update on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, avatar_url, bio) on public.profiles to authenticated;

alter table public.broadcast_settings enable row level security;
drop policy if exists "Broadcast settings are publicly readable" on public.broadcast_settings;
create policy "Broadcast settings are publicly readable" on public.broadcast_settings for select to anon, authenticated using (true);
drop policy if exists "Administrators can create broadcast settings" on public.broadcast_settings;
create policy "Administrators can create broadcast settings" on public.broadcast_settings for insert to authenticated with check (private.has_staff_role(array['admin']));
drop policy if exists "Administrators can update broadcast settings" on public.broadcast_settings;
create policy "Administrators can update broadcast settings" on public.broadcast_settings for update to authenticated using (private.has_staff_role(array['admin'])) with check (private.has_staff_role(array['admin']));
grant select on public.broadcast_settings to anon, authenticated;
grant insert, update on public.broadcast_settings to authenticated;

-- Phase 5: ministry content, personal Bible library, moderation and storage.
-- No church content is seeded; the ministry team must publish verified information.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.has_staff_role(_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.role = any (_roles)
  );
$$;
revoke all on function private.has_staff_role(text[]) from public, anon;
grant execute on function private.has_staff_role(text[]) to authenticated;

create or replace function private.prevent_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and (select auth.uid()) is not null then
    raise exception 'Profile roles can only be assigned through trusted administration.';
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_role_guard on public.profiles;
create trigger profiles_role_guard before update on public.profiles
for each row execute function private.prevent_profile_role_change();

revoke update on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, avatar_url, bio) on public.profiles to authenticated;
drop policy if exists "Staff can read all profiles" on public.profiles;
create policy "Staff can read all profiles" on public.profiles
for select to authenticated using (private.has_staff_role(array['admin']));

create table if not exists public.sermons (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 180),
  description text check (description is null or char_length(description) <= 3000),
  speaker text check (speaker is null or char_length(speaker) <= 120),
  series text check (series is null or char_length(series) <= 160),
  scripture_reference text check (scripture_reference is null or char_length(scripture_reference) <= 120),
  audio_url text check (audio_url is null or (audio_url like 'https://%' and char_length(audio_url) <= 2000)),
  image_url text check (image_url is null or (image_url like 'https://%' and char_length(image_url) <= 2000)),
  duration_seconds integer check (duration_seconds is null or duration_seconds > 0),
  is_published boolean not null default false,
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.programme_schedule (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  description text check (description is null or char_length(description) <= 1000),
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  timezone text not null default 'Africa/Accra',
  host text check (host is null or char_length(host) <= 120),
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time <> start_time)
);

create table if not exists public.ministry_events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 180),
  description text check (description is null or char_length(description) <= 4000),
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text check (location is null or char_length(location) <= 240),
  image_url text check (image_url is null or (image_url like 'https://%' and char_length(image_url) <= 2000)),
  registration_url text check (registration_url is null or (registration_url like 'https://%' and char_length(registration_url) <= 2000)),
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 180),
  body text not null check (char_length(body) between 1 and 4000),
  image_url text check (image_url is null or (image_url like 'https://%' and char_length(image_url) <= 2000)),
  is_published boolean not null default false,
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_verses (
  id uuid primary key default gen_random_uuid(),
  verse_date date not null unique,
  reference text not null check (char_length(reference) between 1 and 120),
  translation text not null check (char_length(translation) between 2 and 24),
  verse_text text not null check (char_length(verse_text) between 1 and 2500),
  attribution text not null check (char_length(attribution) between 1 and 500),
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  requester_name text check (requester_name is null or char_length(requester_name) <= 80),
  request_text text not null check (char_length(request_text) between 5 and 3000),
  is_anonymous boolean not null default false,
  status text not null default 'new' check (status in ('new','praying','answered','archived')),
  assigned_to uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  display_name text check (display_name is null or char_length(display_name) <= 80),
  post_type text not null default 'testimony' check (post_type in ('testimony','community')),
  body text not null check (char_length(body) between 5 and 3000),
  is_anonymous boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  published_at timestamptz,
  moderated_by uuid references auth.users(id) on delete set null,
  moderated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bible_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  verse_ref text not null check (char_length(verse_ref) <= 80),
  translation text not null check (char_length(translation) <= 24),
  created_at timestamptz not null default now(),
  unique (user_id, verse_ref, translation)
);

create table if not exists public.bible_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  verse_ref text not null check (char_length(verse_ref) <= 80),
  translation text not null check (char_length(translation) <= 24),
  note_text text not null check (char_length(note_text) between 1 and 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, verse_ref, translation)
);

create table if not exists public.bible_highlights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  verse_ref text not null check (char_length(verse_ref) <= 80),
  translation text not null check (char_length(translation) <= 24),
  highlight_color text not null default 'gold' check (highlight_color in ('gold','sage','rose','blue')),
  created_at timestamptz not null default now(),
  unique (user_id, verse_ref, translation)
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check (action in ('insert','update','delete')),
  entity_type text not null,
  entity_id uuid,
  created_at timestamptz not null default now()
);

create index if not exists sermons_published_idx on public.sermons (published_at desc) where is_published = true;
create index if not exists programme_schedule_order_idx on public.programme_schedule (day_of_week, start_time) where is_published = true;
create index if not exists ministry_events_upcoming_idx on public.ministry_events (starts_at) where is_published = true;
create index if not exists prayer_requests_queue_idx on public.prayer_requests (status, created_at desc);
create index if not exists community_posts_queue_idx on public.community_posts (status, created_at desc);

create or replace function private.touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end; $$;

do $$
declare t text;
begin
  foreach t in array array['sermons','programme_schedule','ministry_events','announcements','daily_verses','prayer_requests','community_posts','bible_notes'] loop
    execute format('drop trigger if exists touch_updated_at on public.%I', t);
    execute format('create trigger touch_updated_at before update on public.%I for each row execute function private.touch_updated_at()', t);
  end loop;
end $$;

alter table public.sermons enable row level security;
alter table public.programme_schedule enable row level security;
alter table public.ministry_events enable row level security;
alter table public.announcements enable row level security;
alter table public.daily_verses enable row level security;
alter table public.prayer_requests enable row level security;
alter table public.community_posts enable row level security;
alter table public.bible_bookmarks enable row level security;
alter table public.bible_notes enable row level security;
alter table public.bible_highlights enable row level security;
alter table public.audit_logs enable row level security;

grant select on public.sermons, public.programme_schedule, public.ministry_events, public.announcements, public.daily_verses to anon, authenticated;
grant insert, update, delete on public.sermons, public.programme_schedule, public.ministry_events, public.announcements, public.daily_verses to authenticated;
grant select, insert, update, delete on public.prayer_requests, public.community_posts to authenticated;
grant insert on public.prayer_requests, public.community_posts to anon;
grant select, insert, update, delete on public.bible_bookmarks, public.bible_notes, public.bible_highlights to authenticated;
grant select on public.audit_logs to authenticated;

drop policy if exists "Published sermons are public" on public.sermons;
create policy "Published sermons are public" on public.sermons for select to anon, authenticated using (is_published = true);
drop policy if exists "Editors manage sermons" on public.sermons;
create policy "Editors manage sermons" on public.sermons for all to authenticated using (private.has_staff_role(array['admin','editor'])) with check (private.has_staff_role(array['admin','editor']));

drop policy if exists "Published schedule is public" on public.programme_schedule;
create policy "Published schedule is public" on public.programme_schedule for select to anon, authenticated using (is_published = true);
drop policy if exists "Editors manage schedule" on public.programme_schedule;
create policy "Editors manage schedule" on public.programme_schedule for all to authenticated using (private.has_staff_role(array['admin','editor'])) with check (private.has_staff_role(array['admin','editor']));

drop policy if exists "Published events are public" on public.ministry_events;
create policy "Published events are public" on public.ministry_events for select to anon, authenticated using (is_published = true);
drop policy if exists "Editors manage events" on public.ministry_events;
create policy "Editors manage events" on public.ministry_events for all to authenticated using (private.has_staff_role(array['admin','editor'])) with check (private.has_staff_role(array['admin','editor']));

drop policy if exists "Published announcements are public" on public.announcements;
create policy "Published announcements are public" on public.announcements for select to anon, authenticated using (is_published = true);
drop policy if exists "Editors manage announcements" on public.announcements;
create policy "Editors manage announcements" on public.announcements for all to authenticated using (private.has_staff_role(array['admin','editor'])) with check (private.has_staff_role(array['admin','editor']));

drop policy if exists "Published daily verses are public" on public.daily_verses;
create policy "Published daily verses are public" on public.daily_verses for select to anon, authenticated using (is_published = true);
drop policy if exists "Editors manage daily verses" on public.daily_verses;
create policy "Editors manage daily verses" on public.daily_verses for all to authenticated using (private.has_staff_role(array['admin','editor'])) with check (private.has_staff_role(array['admin','editor']));

drop policy if exists "Prayer requests are private to their owner and prayer team" on public.prayer_requests;
create policy "Prayer requests are private to their owner and prayer team" on public.prayer_requests for select to authenticated
using ((user_id = (select auth.uid()) and is_anonymous = false) or private.has_staff_role(array['admin','prayer_team']));
drop policy if exists "Prayer requests can be submitted" on public.prayer_requests;
create policy "Prayer requests can be submitted" on public.prayer_requests for insert to anon, authenticated
with check (
  (user_id is null and is_anonymous = true)
  or (user_id = (select auth.uid()) and user_id is not null)
);
drop policy if exists "Prayer team can update requests" on public.prayer_requests;
create policy "Prayer team can update requests" on public.prayer_requests for update to authenticated
using (private.has_staff_role(array['admin','prayer_team']))
with check (private.has_staff_role(array['admin','prayer_team']));
drop policy if exists "Admins can delete requests" on public.prayer_requests;
create policy "Admins can delete requests" on public.prayer_requests for delete to authenticated using (private.has_staff_role(array['admin']));

drop policy if exists "Approved community posts are public" on public.community_posts;
create policy "Approved community posts are public" on public.community_posts for select to anon, authenticated using (status = 'approved');
drop policy if exists "Authors can read their own posts" on public.community_posts;
create policy "Authors can read their own posts" on public.community_posts for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Community submissions enter moderation" on public.community_posts;
create policy "Community submissions enter moderation" on public.community_posts for insert to anon, authenticated
with check (status = 'pending' and (user_id is null or user_id = (select auth.uid())));
drop policy if exists "Moderators can review community posts" on public.community_posts;
create policy "Moderators can review community posts" on public.community_posts for update to authenticated
using (private.has_staff_role(array['admin','moderator']))
with check (private.has_staff_role(array['admin','moderator']));
drop policy if exists "Admins can delete community posts" on public.community_posts;
create policy "Admins can delete community posts" on public.community_posts for delete to authenticated using (private.has_staff_role(array['admin']));

drop policy if exists "Users manage their own Bible bookmarks" on public.bible_bookmarks;
create policy "Users manage their own Bible bookmarks" on public.bible_bookmarks for all to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Users manage their own Bible notes" on public.bible_notes;
create policy "Users manage their own Bible notes" on public.bible_notes for all to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Users manage their own Bible highlights" on public.bible_highlights;
create policy "Users manage their own Bible highlights" on public.bible_highlights for all to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "Admins can read audit logs" on public.audit_logs;
create policy "Admins can read audit logs" on public.audit_logs for select to authenticated using (private.has_staff_role(array['admin']));

create or replace function private.log_content_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare changed_id uuid;
begin
  if tg_op = 'DELETE' then changed_id := old.id; else changed_id := new.id; end if;
  insert into public.audit_logs(actor_id, action, entity_type, entity_id)
  values ((select auth.uid()), lower(tg_op), tg_table_name, changed_id);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function private.log_content_change() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['sermons','programme_schedule','ministry_events','announcements','daily_verses','community_posts'] loop
    execute format('drop trigger if exists content_audit on public.%I', t);
    execute format('create trigger content_audit after insert or update or delete on public.%I for each row execute function private.log_content_change()', t);
  end loop;
end $$;

insert into storage.buckets (id, name, public)
values ('ministry-media','ministry-media',true),('sermon-audio','sermon-audio',true)
on conflict (id) do nothing;

drop policy if exists "Public ministry media is readable" on storage.objects;
create policy "Public ministry media is readable" on storage.objects for select to anon, authenticated
using (bucket_id in ('ministry-media','sermon-audio'));
drop policy if exists "Editors upload ministry media" on storage.objects;
create policy "Editors upload ministry media" on storage.objects for insert to authenticated
with check (bucket_id in ('ministry-media','sermon-audio') and private.has_staff_role(array['admin','editor']));
drop policy if exists "Editors update ministry media" on storage.objects;
create policy "Editors update ministry media" on storage.objects for update to authenticated
using (bucket_id in ('ministry-media','sermon-audio') and private.has_staff_role(array['admin','editor']))
with check (bucket_id in ('ministry-media','sermon-audio') and private.has_staff_role(array['admin','editor']));
drop policy if exists "Admins delete ministry media" on storage.objects;
create policy "Admins delete ministry media" on storage.objects for delete to authenticated
using (bucket_id in ('ministry-media','sermon-audio') and private.has_staff_role(array['admin']));

