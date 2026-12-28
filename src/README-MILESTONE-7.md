# Milestone 7 — Administration

## Scope
The admin workspace is protected by authenticated server-side role checks and Supabase RLS. Content managers cover sermons, programme schedule, events, announcements and daily verses. Broadcast settings are readable publicly and writable only by administrators.

## Roles
Supported roles: member, admin, editor, moderator and prayer_team. Do not assign roles from client-side forms. A trusted project owner may assign the first administrator through the Supabase SQL editor after verifying the target auth user ID.

Example trusted operation:
```sql
update public.profiles
set role = 'admin'
where id = 'VERIFIED_AUTH_USER_UUID';
```

The authenticated member's browser session cannot update the role column. Column-level grants and a database trigger enforce this independently of UI visibility.

## RLS
- Admin/editor: ministry content management.
- Admin: broadcast settings and audit log access.
- Admin/prayer_team: prayer request queue.
- Admin/moderator: community moderation.
- Public: published sermons, events, schedule, announcements and daily verses only.

Always test both allowed and denied actions using separate accounts.
