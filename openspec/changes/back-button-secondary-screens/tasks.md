## 1. Implementation

- [x] 1.1 Add a shared icon-only back button.
- [x] 1.2 Add back navigation to tracking secondary screens and reuse the button in the demo.

## 2. Verification

- [x] 2.1 Run the frontend tests and build.
- [x] 2.2 Check secondary screens, back navigation and flag behavior in Chromium.

## Verification

- Code review passed for resolved routes, role checks and the shared native button. Type checking and all 157 frontend tests passed.
- Performance review found a 0.23 kB increase in the main gzip JavaScript bundle with monitoring disabled, from 86.78 kB to 87.01 kB. No new dependencies or requests are introduced by the button.
- Reliability review passed in Chromium with both monitoring settings and mocked tracking responses. Coverage includes keyboard activation, browser history, direct links, tab visibility, role selection and returning from the editor without saving. The demo preview covered its existing return destinations.
