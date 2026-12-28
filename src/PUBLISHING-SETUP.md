# Publishing and environment setup

## Vercel environment variables
Configure values in the Vercel project settings for the required deployment environments.

Browser-safe:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or Supabase publishable key)

Server-only, only when the relevant feature is enabled:
- `SUPABASE_SERVICE_ROLE_KEY` — never expose to browser code.
- `OPENAI_API_KEY` — only if the PHOS server route is enabled.
- Provider-specific keys — only when the corresponding integration is enabled and licensed.

Do not prefix secret credentials with `NEXT_PUBLIC_`. Do not commit `.env.local`.

## Authentication URLs
In Supabase Authentication URL Configuration, set the production Site URL and add the exact production auth callback URL. Add localhost callback URLs only for local development.

## Storage
Keep public reads limited to intentionally public media buckets. Upload and delete policies must require the appropriate authenticated staff role. Profile avatars should be written only inside the signed-in user's folder.

## Bible translations
Only show translations whose text source, access method and licence are verified. Copyrighted translations require the correct licence and attribution. Do not bundle protected text or claim that an edition is available until its provider and rights have been confirmed.

## Church media
Use church-supplied photos and confirm that the church has permission to publish them. Do not present stock photography as a photograph of the congregation or ministry.
