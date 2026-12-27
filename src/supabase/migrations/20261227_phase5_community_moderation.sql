-- Phase 5 follow-up: allow approved testimony reads and moderation queue access.
grant select on public.community_posts to anon;
drop policy if exists "Moderators can read all community posts" on public.community_posts;
create policy "Moderators can read all community posts" on public.community_posts
for select to authenticated using (private.has_staff_role(array['admin','moderator']));
