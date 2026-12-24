# The Bride Online Radio — publishing setup

## Server-side keys

Add these in Vercel → bride-audio → Settings → Environment Variables. Select Production and store credentials as Secret values.

- OPENAI_API_KEY — enables Phos AI. Obtain it from the OpenAI API Platform.
- OPENAI_MODEL — optional model override; the current project default is gpt-4.1-mini.
- API_BIBLE_API_KEY — API.Bible access key.
- API_BIBLE_ID — ID of the Bible edition selected in your API.Bible dashboard and licensed for this app.

Keep the existing Supabase values:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY

Do not put secret keys in NEXT_PUBLIC_ variables or client-side code.

## Bible translation licensing

The Akuapem Twi and World English Bible options have been removed from the reader. The reader shows the 66-book canon and chapter selector, but it will not display Scripture until a translation is selected and authorized. Review the exact copyright and licence metadata for the chosen Bible in API.Bible. Commercial use includes ads, sponsorships, subscriptions, in-app promotions and other revenue. API.Bible requires the correct commercial agreement and translation rights for monetized use. Its web-app Fair Use Management System (FUMS) requirements must also be followed.

## Images

The interface currently uses Unsplash-hosted background photos. If you later integrate the Unsplash API, follow its hotlinking, photographer-attribution and download-trigger rules.

## Launc���q�^