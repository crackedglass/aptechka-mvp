## Context

At bc07e4e the prototype uses browser-local care data and simulated roles. The tracking client already implements the current API workflows. The backend assigns a shared guest identity.

## Decisions

Use the prototype's mobile layout, brand, navigation, daily progress and plan sections. Open the overview at the root. Use hash navigation for the overview, today's checklist, plan, profile and inbox. Resolve the account and profiles through `GET /api/me` and `GET /api/tracking/patients`. Read the overview from the current local day of the selected patient. Compute progress from scheduled and completed events, excluding cancelled events. Use the same calendar and report operations in the checklist and plan.

Use the active backend role to expose the supported operations. Keep profile, calendar, plans, reports, notification read state and access revocation on the tracking API. Use the original prototype's existing palette, typography and controls. Keep the overview compact on mobile with the daily progress card above the bottom navigation.

## Risks / Trade-offs

Show loading and retry states for unavailable reads. Avoid using stale calendar data for a new selection or showing an empty list before the first response. Never import browser-local demo records or infer a relationship between tracking and older patient records. Verify persistence in the Compose deployment and validate the former entry URLs.
