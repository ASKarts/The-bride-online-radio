# Bible integration update â€” Step 8

## Implemented in source
- Translation selector for WEB, Akuapem Twi, NIV and NKJV.
- Full 66-book Protestant catalogue and chapter navigation for WEB and Akuapem Twi.
- Server-side chapter retrieval from eBible.org for WEBP and Akuapem Twi.
- Visible translation-specific attribution and license notices.
- NIV and NKJV appear as unavailable until a translation-specific license and provider access are configured; no copyrighted text is bundled.
- Twi keyword search is explicitly marked unavailable; chapter browsing is supported.

## Licensing
- WEBP is public domain: https://ebible.org/details.php?id=engwebp
- Akuapem Twi is licensed CC BY-SA 4.0. Preserve attribution and share adaptations under the same license: https://ebible.org/find/show.php?id=twi
- NIV and NKJV are copyright-protected and require the appropriate license. API.Bible terms explain translation-specific permissions: https://api.bible/terms-and-conditions

## Not yet verified
- Live server fetches from eBible.org in the deployment environment.
- All 1,189 chapter responses for both available editions.
- Search indexing for Twi.
- NIV/NKJV access pending licenses and provider IDs.
- Full Next.js production build and end-to-end tests.

Do not mark Step 8 passed or deploy until the live chapter retrieval, complete canon/chapter checks, production build, service integrations, and security tests pass.


## Delivery model
The two open editions are retrieved one chapter at a tim¶»§q«^