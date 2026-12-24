# Milestone 7 â€” Administration dashboard

## Included
- Server-rendered `/admin` route with authentication and staff-role gate.
- Dashboard overview counts for events, new prayer requests, pending community posts, and profiles (admin only).
- Ministry management entry points for broadcast, content, events, prayer, community, and settings.
- SQL migration adding staff roles, a non-recursive SECURITY DEFINER role-check helper, staff-only RLS policies, content catalogue, and broadcast settings.
- No staff role is granted automatically; the first administrator must be assigned deliberately by a trusted project owner in Supabase.

## Setup
1. Apply `supabase/schema.sql` in the Supabase SQL editor (for an existing database, review it as a migration before applying).
2. Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Create the first trusted administrator account, then assign its profile role using the Supabase SQL editor:

```sql
update public.profiles
set role = 'admin'
where id = 'YOUR_AUTH_USER_UUID';
```

4. Visit `/admin`. Unauthenticated visitors are sent to `/login`; signed-in users without an authorized staff role are returned to `/`.

## Security notes
- The dashboard uses the authenticated Supabase server client and checks the user's profile role on the server.
- RLS is the authorization boundary; hiding links in the UI is not treated as security.
- Prayer request reads and updates are limited to `admin` and `prayer_team` roles.
- Content an¶»§q«^