## Why

Temporarily hide patient monitoring until it is ready to be shown again.

## What Changes

- Add a frontend build flag with monitoring disabled by default.
- Hide monitoring, camera access and monitoring demo notifications while the flag is off.

## Capabilities

### New Capabilities

- `patient-monitoring-availability` controls access to the existing monitoring UI.

### Modified Capabilities

None.

## Impact

Tracking and demo frontend views and build configuration. The backend API contract is outside this UI change.
