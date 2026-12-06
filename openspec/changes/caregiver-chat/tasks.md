## Implementation

- [x] Enable the composer for guest caregiver chat and preserve role checks for other writes.
- [x] Persist and return demo attribution through the tracking chat API.

## Verification

- [x] Check chat access, idempotency, and attribution in backend tests.
- [x] Build and test the frontend and exercise role switching and chat in Chromium.

## Review results

- Code review passed. The preview can submit only through the chat composer. The API checks profile membership and guest identity, and regular messages preserve their existing request fingerprint. OpenAPI validation and all 20 backend and 157 frontend tests passed.
- Performance review passed for bundle size and request count. With the same production build settings, the main JavaScript bundle grew from 86.96 kB to 87.13 kB gzip. The chat continues to use its existing endpoint and polling interval.
- Reliability review passed in Chromium. Route fixtures exercised manager and caregiver sends, patient preview, blank drafts, lost responses and request ID reuse. The built frontend and backend also exchanged messages in both guest layouts and retained attribution after reload using isolated H2. PostgreSQL execution was outside this verification run.

The checked frontend bundle is `index-CobGFNi-.js` with SHA-256 `73e56ca10b3577fb0c1ced8e00e68dddd147824f389201fcc37138901d7b9500`. The checked backend JAR has SHA-256 `340c166d05b785ea2b3448d03120b43f7b468e352a4f5bcefc7bbcdd8ccb1da4`.
