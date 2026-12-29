-- Consolidate read access by role/action without changing who can read each row.
drop policy if exists "Published sermons are public" on public.sermons;
drop policy if exists "Editors manage sermons" on public.sermons;
create policy "Published sermons are public" on public.sermons
for select to anon using (is_published = true);
create policy "Authenticated users read sermons" on public.sermons
for select to authenticated
using (is_published = true or private.has_staff_role(array['admin','editor']));
create policy "Editors insert sermons" on public.sermons
for insert to authenticated with check (private.has_staff_role(array['admin','editor']));
create policy "Editors update sermons" on public.sermons
for update to authenticated using (private.has_staff_role(array['admin','editor']))
with check (private.has_staff_role(array['admin','editor']));
create policy "Editors delete sermons" on public.sermons
for delete to authenticated using (private.has_staff_role(array['admin','editor']));

drop policy if exists "Published schedule is public" on public.programme_schedule;
drop policy if exists "Editors manage schedule" on public.programme_schedule;
create policy "Published schedule is public" on public.programme_schedule
for select to anon using (is_published = true);
create policy "Authenticated users read schedule" on public.programme_schedule
for select to authenticated
using (is_published = true or private.has_staff_role(array['admin','editor']));
create policy "Editors insert schedule" on public.programme_schedule
for insert to authenticated with check (private.has_staff_role(array['admin','editor']));
create policy "Editors update schedule" on public.programme_schedule
for update to authenticated using (private.has_staff_role(array['admin','editor']))
with check (private.has_staff_role(array['admin','editor']));
create policy "Editors delete schedule" on public.programme_schedule
for delete to authenticated using (private.has_staff_role(array['admin','editor']));

drop policy if exists "Published events are public" on public.ministry_events;
drop policy if exists "Editors manage events" on public.ministry_events;
create policy "Published events are public" on public.ministry_events
for select to anon using (is_published = true);
create policy "Authenticated users read events" on public.ministry_events
for select to authenticated
using (is_published = true or private.has_staff_role(array['admin','editor']));
create policy "Editors insert events" on public.ministry_events
for insert to authenticated with check (private.has_staff_role(array['admin','editor']));
create policy "Editors update events" on public.ministry_events
for update to authenticated using (private.has_staff_role(array['admin','editor']))
with check (private.has_staff_role(array['admin','editor']));
create policy "Editors delete events" on public.ministry_events
for delete to authenticated using (private.has_staff_role(array['admin','editor']));

drop policy if exists "Published announcements are public" on public.announcements;
drop policy if exists "Editors manage announcements" on public.announcements;
create policy "Published announcements are public" on public.announcements
for select to anon using (is_published = true);
create policy "Authenticated users read announcements" on public.announcements
for select to authenticated
using (is_published = true or private.has_staff_role(array['admin','editor']));
create policy "Editors insert announcements" on public.announcements
for insert to authenticated with check (private.has_staff_role(array['admin','editor']));
create policy "Editors update announcements" on public.announcements
for update to authenticated using (private.has_staff_role(array['admin','editor']))
with check (private.has_staff_role(array['admin','editor']));
create policy "Editors delete announcements" on public.announcements
for delete to authenticated using (private.has_staff_role(array['admin','editor']));

drop policy if exists "Members can read their own profile" on public.profiles;
drop policy if exists "Staff can read all profiles" on public.profiles;
create policy "Members and staff can read profiles" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or private.has_staff_role(array['admin']));

drop policy if exists "Approved community posts are public" on public.community_posts;
drop policy if exists "Authors can read their own posts" on public.community_posts;
drop policy if exists "Moderators can read all community posts" on public.community_posts;
create policy "Approved community posts are public" on public.community_posts
for select to anon using (status = 'approved');
create policy "Authenticated users read community posts" on public.community_posts
for select to authenticated
using (
  status = 'approved'
  or user_id = (select auth.uid())
  or private.has_staff_role(array['admin','moderator'])
);
