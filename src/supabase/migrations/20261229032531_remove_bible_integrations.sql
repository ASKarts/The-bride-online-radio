drop table if exists public.bible_bookmarks;
drop table if exists public.bible_notes;
drop table if exists public.bible_highlights;
drop table if exists public.daily_verses;
alter table public.sermons drop column if exists scripture_reference;
