## Context

The request applies to the server-backed calendar at base revision `536193f`. The current tracking panels, status badges and back button provide the visual reference. The contract is `backend/src/main/resources/openapi/aptechka.yaml`, operations `getTrackingDay` and `changeOccurrence`.

## Decisions

- Display the API day order and the latest status of each occurrence. Cards share the event heading and status presentation with the details screen. Status also appears in text.
- Put the patient, date and occurrence ID in the details hash. Resolve the patient among available profiles and then resolve the exact occurrence from the existing day response. Use a single day read for the list and details.
- Return to the originating calendar date through app history. Use the date and patient from the details route for the direct-link fallback.
- Reuse the current occurrence details and role-aware actions, including refresh after updates. Show retry feedback on read failure and an unavailable state if a successful read no longer contains the occurrence.

## Verification

Exercise all four statuses, mobile card layout, keyboard access, exact selection between repeated occurrences, back navigation, direct access, missing events and a status refresh after an action.
