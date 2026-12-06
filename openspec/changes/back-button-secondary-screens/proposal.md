## Why

Screens opened outside the bottom navigation need an in-app way to return.

## What Changes

- Add a shared icon-only back button using the existing round button and chevron.
- Show the button on secondary screens and reuse it for existing demo back controls.

## Capabilities

### Modified Capabilities

- `backend-backed-frontend` gives users a back action on secondary screens.

## Impact

Frontend navigation and shared UI. The change needs no API operations.
