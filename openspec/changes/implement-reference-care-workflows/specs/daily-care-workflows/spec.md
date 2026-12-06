## ADDED Requirements

### Requirement: Daily plan presents actionable care events
The active application SHALL present the existing backend-backed daily plan to authorized patients and caregivers, including scheduled time, status, and relevant instructions. Existing tracking APIs remain the source of truth; this change SHALL integrate reference-style views without duplicating plan generation.

#### Scenario: View today's plan
- **WHEN** an authorized user opens the daily plan
- **THEN** the system displays that patient's scheduled events in time order with completion status

### Requirement: Patient or caregiver can record a dose outcome
The active application SHALL use the existing permission-checked tracking operations to record dose outcomes and SHALL NOT create a parallel dose log.

#### Scenario: Confirm a dose
- **WHEN** a permitted user confirms that a scheduled dose was taken
- **THEN** the system records the outcome and actual time and updates daily progress

#### Scenario: User lacks dose permission
- **WHEN** a user without dose-recording permission attempts to update a dose
- **THEN** the system rejects the update and leaves the dose unchanged

### Requirement: Daily progress reflects recorded outcomes
The active application SHALL summarize progress from persisted tracking outcomes and SHALL use existing backend status calculations.

#### Scenario: Progress updates after dose recording
- **WHEN** a dose outcome is saved
- **THEN** the daily progress summary reflects the saved outcome

### Requirement: Care notifications reflect care events
The active application SHALL integrate existing tracking notifications where available and SHALL preserve their persisted per-user read state.

#### Scenario: Read a notification
- **WHEN** a user marks a notification as read
- **THEN** its read state is persisted for that user
