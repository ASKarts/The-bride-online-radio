# The Bride Online Radio

Next.js 15, React 19 and Supabase application for The Bride of Christ.

## Local setup
1. Use Node.js 20 or later.
2. Install dependencies with `npm ci` (or `npm install` if no lockfile is present).
3. Copy `.env.example` to `.env.local`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Run `npm run dev` and open the local URL.

## Database
- New Supabase projects: review and apply `supabase/schema.sql`.
- Existing project: apply the ordered SQL migrations in `supabase/migrations`; do not replace a live schema with a bootstrap file.
- The live project has profiles, broadcast settings, sermons, programme schedule, events, announcements, daily verses, prayer requests and community posts.
- Public content is visible only when published. Admin/editor operations are protected by RLS.
- Profile role changes are reserved for trusted server/database administration. Authenticated members may update only their display name, avatar URL and bio.

## Secrets
Only the Supabase URL and anon/publishable key belong in browser-exposed `NEXT_PUBLIC_` variables. Service-role keys, AI provider keys and other privileged credentials must remain server-side. Never commit secrets.

## Content integrity
No sample sermons, events, testimonials, verses, founder biography or statistics are seeded. The church team must supply and approve the real content before publication.

## Checks
- `npm run build` — production build.
- `npm run lint` — ESLint.
- `npm run qa:live-bible` — canon metadata and live Genesis 1 endpoint smoke checks.
