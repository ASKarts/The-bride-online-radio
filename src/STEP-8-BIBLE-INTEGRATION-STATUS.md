# Bible integration status

## Release rule
The Bible reader may expose only editions whose live provider, chapter retrieval and usage rights have been verified. A catalogue of book names is not proof of an available Bible translation.

## Checks
- Canon metadata: 66 unique books and 1,189 chapters.
- Live provider: test a real chapter response.
- Licensing: verify the exact edition and required attribution.
- Failure state: do not display fabricated or placeholder verse text.
- Protected editions: keep NIV and NKJV hidden until their licensing and provider configuration are confirmed.

## Current status
Live verification must be run in the target deployment environment. This file does not claim the full Bible integration is complete.
