## Why

The original prototype shows simulated care data. The main address should present the familiar prototype interface backed by the medication and procedure tracking API.

## What Changes

- Reuse the prototype's branded header, bottom navigation, overview progress card and plan layout with server data.
- Connect the patient profile, plans, calendar, completion reports and inbox. Keep existing caregiver access management.
- Open the backend-backed interface at the root and from former prototype URLs. Verify it through the Compose deployment.

## Capabilities

### New Capabilities

- `backend-backed-frontend` governs opening and using the prototype interface with server data.

### Modified Capabilities

None.

## Impact

The frontend reuses the prototype's presentation and the tracking client's server operations. The tracking API has its own patient identifiers. The previous inventory and health APIs use separate profiles, and simulated chat and device integrations have no tracking counterpart.
