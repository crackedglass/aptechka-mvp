## ADDED Requirements

### Requirement: Authorized users manage treatment courses
The system SHALL integrate reference-style treatment planning with existing permission-checked course and recurring-plan APIs. It SHALL NOT create duplicate course or schedule persistence.

#### Scenario: Create a treatment course
- **WHEN** a permitted user saves a valid course
- **THEN** the course is persisted for the selected patient and contributes scheduled doses to the daily plan

#### Scenario: Unauthorized course modification
- **WHEN** a user without treatment-management permission attempts to change a course
- **THEN** the system rejects the change and preserves the existing course

### Requirement: Recurring schedules generate dose events
The system SHALL use existing recurring-plan and course scheduling behavior for effective dates and generated events; this change SHALL connect the reference-style UI to that behavior.

#### Scenario: Schedule doses within course dates
- **WHEN** the system builds a plan for a date in the course period
- **THEN** it includes events matching the configured recurrence and excludes dates outside the period

### Requirement: Care plans support procedures and other events
The active application SHALL expose existing recurring care events and procedures through integrated views, using existing persisted tracking operations for completion.

#### Scenario: Complete a procedure event
- **WHEN** a permitted user marks a scheduled procedure complete
- **THEN** the event completion is persisted and appears as complete in the daily plan
