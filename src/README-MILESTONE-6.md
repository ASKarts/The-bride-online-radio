# The Bride Online Radio â€” Milestone 6

## Included
- Events screen with event categories, dates, Ghana-time labels and local reminder toggles.
- Prayer & Care form with request category, optional name, privacy preference and client-side validation.
- Community board with update/scripture/worship filters and local encouragement reactions.
- Responsive frosted-glass styling consistent with the app's existing visual system.
- Supabase SQL tables and RLS policies for events, prayer requests and community posts.

## Important integration status
The screens currently use sample event/community content and browser-local interaction state. The prayer form confirms a local demo submission only; it does not transmit a request. The SQL schema is supplied but must be applied to a configured Supabase project. Prayer-team access is intentionally not granted until a verified staff-role model is implemented in Milestone 7. Community posts are submission-for-review only; public posting and moderation workflows are not yet wired to the UI.

## Setup
1. Merge these files into the latest project from Milestone 5.
2. Install dependencies with `npm install`.
3. Configure Supabase environment values using `.env.example`.
4. Run the SQL in `supabase/schema.sql` in the Supabase SQL editor.
5. Run `npm run dev` and inspect Events, Prayer and Community.

## Verification
A dependency installation was attempted in the build environment but timed out. Therefore, a production build and runtime integrati¶»§q«^