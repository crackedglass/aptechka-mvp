## 1. Implementation

- [x] 1.1 Add and document the opt-in build flag.
- [x] 1.2 Gate overview cards, direct routes and demo notifications.

## 2. Verification

- [x] 2.1 Check notifications with both flag values and run the frontend test suite.
- [x] 2.2 Verify production bundles and navigation with the feature off and on.

## Verification

- Code review passed for overview, hash routing, role access and notification receipts. The frontend type check and all 157 tests passed.
- Performance review found no increase in gzip size for the main bundle at Vite's reported precision. The previous working-tree baseline was 86.87 kB, the disabled build was 86.78 kB and the enabled build was 86.87 kB.
- Reliability review passed for both builds in Chromium using production assets and mocked tracking responses. The demo preview covered the notification feed, disabled camera access and enabled camera navigation. Deployment and video playback were outside this check.
