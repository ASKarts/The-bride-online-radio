# The Bride Online Radio â€” Step 8 QA report (partial)

## Verified in this environment
- Archive extracted successfully.
- Canonical Protestant Bible catalogue: 66 unique books (39 Old Testament, 27 New Testament).
- All 66 books have chapter-count metadata; total is 1,189 chapters.
- `node scripts/check-bible-canon.mjs` passes.
- TypeScript/TSX syntax transpilation passes for 13 source files.
- Bible reader UI supports book/chapter navigation, provider-backed chapter retrieval, keyword/reference search, font scaling, bookmarks and recently-read history (browser-local storage).
- Bible API key is server-only; it is not exposed through a `NEXT_PUBLIC_` variable.

## Not verified / blockers
- Full Next.js type-check and production build: not completed because project dependencies are absent and the environment has no package-registry network access. `npm install --offline` fails because the required packages are not cached.
- Live Bible verse retrieval and search: not tested because `API_BIBLE_API_KEY` has not been configured. The app lists all 66 books and chapter counts without the key, but it does not bundle the complete verse text locally.
- Supabase auth, RLS, admin actions, prayer/community workflows, radio stream playback, and PHOS AI companion live calls: not end-to-end tested because their external service credentials are not configured.
- Browser/device responsiveness, accessibility, and production security testing: not completed.

## Bible text source
The reader is¶»§q«^