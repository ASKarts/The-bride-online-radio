# Bible translation verification

This document records checks required before a Bible edition is shown as available.

## Required checks
- Confirm the exact edition and language with the provider.
- Verify the source URL and chapter response format.
- Verify licensing, attribution and any usage restrictions.
- Test representative Old Testament and New Testament chapters.
- Confirm failures are handled without displaying placeholder Scripture.
- Hide editions that fail any required check.

## Current status
The live deployment and provider access must be checked at runtime. A catalogue entry or chapter-count list is not proof that verse text is available. NIV and NKJV must remain hidden unless valid licensing and provider credentials are configured. Do not claim a translation is verified based solely on a local catalogue.

## Smoke test
Run `npm run qa:live-bible` from the `src` application directory. This checks the 66-book / 1,189-chapter catalogue metadata and requests Genesis 1 from configured open-edition endpoints. A network failure is a failed live check, not a pass.
