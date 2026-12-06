## ADDED Requirements

### Requirement: Live role workspace
The app SHALL present the Figma role workspace using the authenticated tracking membership.

#### Scenario: Role overview
- **WHEN** a tracking profile opens
- **THEN** a patient sees scheduled care, a caregiver sees daily tasks, and a manager sees progress and household inventory

#### Scenario: Household records
- **WHEN** an authorized care-team member opens the pharmacy or chat
- **THEN** the app reads persisted records scoped to that tracking profile

#### Scenario: Doctor history
- **WHEN** a patient or manager selects a report period
- **THEN** the app displays recorded events and distinguishes unconfirmed events from completion

#### Scenario: Manager previews a role
- **WHEN** a guest manager chooses the patient or caregiver card
- **THEN** the selected layout reads the same persisted profile and offers read-only interactions
- **AND** the manager can return to the role picker from the header
