# The Bride Online Radio â€” Milestone 5

## Authentication and Supabase foundation
- Supabase browser and server clients using `@supabase/ssr`.
- Session-refresh middleware.
- Email/password sign-up and sign-in screen at `/login`.
- Password-free email magic-link sign-in.
- Auth callback route at `/auth/callback`.
- SQL schema for private user profiles, owner-only Row Level Security policies, and profile creation trigger.
- Environment template for Supabase URL and anon key.

## Configure Supabase
1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` using the project's API settings.
5. In Supabase Authentication > URL Configuration, set the Site URL to your development/production origin and add `<origin>/auth/callback` to Redirect URLs.
6. Run `npm install` and `npm run dev`.
7. Open `/login` to create an account or sign in.

Never put the Supabase service-role key in a `NEXT_PUBLIC_` variable or browser code. The anon/publishable key is intended for client use when Row Level Security is correctly configured.

## Current scope and verification
This milestone supplies the auth foundation and database schema. It does not yet connect every saved item or prayer/community record to a user account, and it does not yet add a profile editor to the main dashboard. Those integrations remain part of later milestones. No Supabase project credential¶»§q«^