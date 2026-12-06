## Context

The request applies to the patient monitoring interface at base revision `536193f`. The existing tracking and demo layouts provide the UI design. The tracking entry point renders placeholder device and camera screens. The demo has local scheduling, device and camera examples. No API operations are needed to change their visibility.

## Decisions

- Use a shared public build flag and explicit opt-in via `true`. Pass the value through the frontend build configuration for local, container and GitHub builds.
- Gate discovery in the overview and resolve disabled monitoring hashes to the overview in both entry points. Keep the existing role checks for enabled routes.
- Use the same flag for the demo notification feed and read receipts. Existing schedule and receipt data stay in storage so they can be used after re-enabling the feature.

## Risks and verification

- Bookmarked hashes and history navigation can bypass a hidden button. Check direct navigation with both settings.
- Demo notification rendering and receipt writes must use the same setting. Check both settings with existing notifications and role tests.
- A disabled build requires no monitoring component mounts or monitoring requests. Check the production entry point with a mocked tracking API and compare bundle sizes.
