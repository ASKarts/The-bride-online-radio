
-- Step 1 live database hardening. Safe to re-run; preserves all content.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.has_staff_role(_roles text[])
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.role=any(_roles)); $$;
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
create policy "Members can read their own profile" on public.profiles for select to authenticated using (id=(select auth.uid()));
drop policy if exists "Members can update their own profile" on public.profiles;
create policy "Members can update their own profile" on public.profiles for update to authenticated using (id=(select auth.uid())) with check (id=(select auth.uid()));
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

alter table public.sermons enable row level security;
alter table public.programme_schedule enable row level security;
alter table public.ministry_events enable row level security;
alter table public.announcements enable row level security;
alter table public.daily_verses enable row level security;
alter table public.prayer_requests enable row level security;
alter table public.community_posts enable row level security;

drop policy if exists "Published sermons are public" on public.sermons;
create policy "Published sermons are public" on public.sermons for select to anon, authenticated using (is_published=true);
drop policy if exists "Editors manage sermons" on public.sermons;
create policy "Editors manage sermons" on public.sermons for all to authenticated using (private.has_staff_role(array['admin','editor'])) with check (private.has_staff_role(array['admin','editor']));

drop policy if exists "Published schedule is public" on public.programme_schedule;
create policy "Published schedule is public" on public.programme_schedule for select to anon, authenticated using (is_published=true);
drop policy if exists "Editors manage schedule" on public.programme_schedule;
create policy "Editors manage schedule" on public.programme_schedule for all to authenticated using (private.has_staff_role(array['admin','editor'])) with check (private.has_staff_role(array['admin','editor']));

drop policy if exists "Published events are public" on public.ministry_events;
create policy "Published events are public" on public.ministry_events for select to anon, authenticated using (is_published=true);
drop policy if exists "Editors manage events" on public.ministry_events;
create policy "Editors manage events" on public.ministry_events for all to authenticated using (private.has_staff_role(array['admin','editor'])) with check (private.has_staff_role(array['admin','editor']));

drop policy if exists "Published announcements are public" on public.announcements;
create policy "Published announcements are public" on public.announcements for select to anon, authenticated using (is_published=true);
drop policy if exists "Editors manage announcements" on public.announcements;
create policy "Editors manage announcements" on public.announcements for all to authenticated using (private.has_staff_role(array['admin','editor'])) with check (private.has_staff_role(array['admin','editor']));

drop policy if exists "Published daily verses are public" on public.daily_verses;
create policy "Published daily verses are public" on public.daily_verses for select to anon, authenticated using (is_published=true);
drop policy if exists "Editors manage daily verses" on public.daily_verses;
create policy "Editors manage daily verses" on public.daily_verses for all to authenticated using (private.has_staff_role(array['admin','editor'])) with check (private.has_staff_role(array['admin','editor']));

drop policy if exists "Prayer requests are private to their owner and prayer team" on public.prayer_requests;
create policy "Prayer requests are private to their owner and prayer team" on public.prayer_requests for select to authenticated using (((user_id=(select auth.uid())) and is_anonymous=false) or private.has_staff_role(array['admin','prayer_team']));
drop policy if exists "Prayer team can update requests" on public.prayer_requests;
create policy "Prayer team can update requests" on public.prayer_requests for update to authenticated using (private.has_staff_role(array['admin','prayer_team'])) with check (private.has_staff_role(array['admin','prayer_team']));
drop policy if exists "Admins can delete requests" on public.prayer_requests;
create policy "Admins can delete requests" on public.prayer_requests for delete to authenticated using (private.has_staff_role(array['admin']));

drop policy if exists "Approved community posts are public" on public.community_posts;
create policy "Approved community posts are public" on public.community_posts for select to anon, authenticated using (status='approved');
drop policy if exists "Authors can read their own posts" on public.community_posts;
create policy "Authors can read their own posts" on public.community_posts for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists "Moderators can read all community posts" on public.community_posts;
create policy "Moderators can read all community posts" on public.community_posts for select to authenticated using (private.has_staff_role(array['admin','moderator']));
drop policy if exists "Moderators can review community posts" on public.community_posts;
create policy "Moderators can review community posts" on public.community_posts for update to authenticated using (private.has_staff_role(array['admin','moderator'])) with check (private.has_staff_role(array['admin','moderator']));
drop policy if exists "Admins can delete community posts" on public.community_posts;
create policy "Admins can delete community posts" on public.community_posts for delete to authenticated using (private.has_staff_role(array['admin']));

grant select on public.sermons,public.programme_schedule,public.ministry_events,public.announcements,public.daily_verses to anon,authenticated;
grant insert,update,delete on public.sermons,public.programme_schedule,public.ministry_events,public.announcements,public.daily_verses to authenticated;
grant select,insert,update,delete on public.prayer_requests,public.community_posts to authenticated;
grant insert on public.prayer_requests,public.community_posts to anon;
