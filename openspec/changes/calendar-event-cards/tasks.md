## 1. Implementation

- [x] 1.1 Add calendar cards and a dedicated occurrence route.
- [x] 1.2 Reuse occurrence details, role controls and existing API reads.

## 2. Verification

- [x] 2.1 Run the frontend tests and build.
- [x] 2.2 Verify the calendar, occurrence navigation and status updates in Chromium.

## Verification

- Code review passed for card status labels, exact occurrence selection, reused role controls and date-preserving back navigation. Type checking and all 157 frontend tests passed.
- Performance review confirmed one shared read for an already selected date when opening an occurrence. There are no per-card requests. The production entry bundle was 87.89 kB gzip as reported by Vite.
- Reliability review passed in Chromium at 320 px with mocked tracking responses. Coverage included all four statuses, keyboard activation, duplicate titles at different times, marking an occurrence complete, calendar refresh, reload, direct links, preview access, missing events and retry.
