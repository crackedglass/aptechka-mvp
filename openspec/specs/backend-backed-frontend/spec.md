## Purpose

Defines the server-backed role-aware tracking frontend behavior.

## ADDED Requirements

### Requirement: Prototype interface with server-backed care tracking

The frontend SHALL offer supported tracking operations according to the role and data returned by the API using the prototype's branded mobile interface.

#### Scenario: Open the overview

- **WHEN** a visitor opens the root, `?demo`, or `?tracking`
- **THEN** the frontend loads the current server identity and patient profiles
- **AND** for a selected profile it shows the prototype's progress card for the patient's current day

#### Scenario: Navigate to the plan

- **WHEN** the user chooses the plan from the bottom navigation
- **THEN** the frontend shows the selected day and its events from the tracking API
- **AND** a manager can open the regular events section and manage plans

#### Scenario: Record an event

- **WHEN** the user saves a supported completion report from the checklist or calendar
- **THEN** the frontend submits the report to the API and shows the saved state
- **AND** a reload shows the same result and corresponding progress

#### Scenario: Load the workspace after an API failure

- **WHEN** an API read fails during startup or loading a section
- **THEN** the frontend displays the error and offers a retry

#### Scenario: Use the app with a shared guest identity

- **WHEN** the backend uses a shared guest
- **THEN** the frontend opens without local account selection
- **AND** the frontend exposes no sign-in, sign-out or invitation controls
