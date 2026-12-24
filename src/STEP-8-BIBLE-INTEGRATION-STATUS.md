# Step 8 — Bible integration status

## Implemented
- Bible reader edition selector for WEB, Akuapem Twi, NIV, and NKJV.
- WEB Updated and Akuapem Twi chapter retrieval through eBible.org, using server-side chapter requests.
- Full 66-book Protestant catalogue and chapter counts: 1,189 chapters.
- Chapter navigation and visible edition attribution.
- NIV and NKJV remain blocked until appropriate licenses and provider access are configured.
- Twi keyword search is not yet supported; chapter-by-chapter reading is supported.

## Verified
- Canon validation script: PASS (66 unique books; 39 OT; 27 NT; 1,189 chapters).
- Live eBible.org references manually confirmed for Genesis 1 and Revelation 22 in both WEB and Akuapem Twi.
- ZIP archive integrity: PASS.

## Not verified
- Runtime server-to-eBible requests from this build environment (outbound DNS/network access unavailable).
- Every chapter fetched end-to-end.
- Twi keyword search.
- NIV/NKJV licensed integration.
- `npm install` and Next.js production build (dependency installation timed out).
- Full app end-to-end, database, authentication, radio, and AI integration tests.

## Offline availability
The full text is not bundled for offline reading. The reader retrieves chapters from eBible.org at runtime and server-caches them. Offline Bible data requires a separate validated USFM/USFX import.

## Release decision
Step 8 remains OPEN. Do not deploy to Vessel until all outstanding integration and production tests pass.
