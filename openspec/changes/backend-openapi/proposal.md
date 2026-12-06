## Why

Clients need a machine-readable contract for the backend. Generating the Spring MVC interfaces from that contract makes route and handler signature changes visible at compile time.

## What Changes

- Describe all application routes under `/api` in OpenAPI.
- Generate Spring MVC interfaces during the Gradle build and implement them in the existing controllers.

## Capabilities

### New Capabilities

- `backend-api-contract` defines the HTTP contract and how the build applies it.

### Modified Capabilities

## Impact

Backend HTTP controllers, the Gradle build, and the OpenAPI document used by API consumers.
