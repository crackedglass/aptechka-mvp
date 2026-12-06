## ADDED Requirements

### Requirement: Users record and review health readings
The active application SHALL integrate existing patient-scoped health reading and threshold APIs for recording and reviewing readings, without duplicating persistence.

#### Scenario: Record a reading
- **WHEN** an authorized user saves a valid reading
- **THEN** the reading is persisted for the patient and appears in monitoring history

### Requirement: Monitoring highlights configured thresholds
The active application SHALL display the existing backend threshold result and SHALL NOT present it as a diagnosis.

#### Scenario: Reading crosses a threshold
- **WHEN** a valid reading is outside a configured threshold
- **THEN** the system flags it for review and does not present a diagnosis

### Requirement: Users create doctor-ready reports
The system SHALL allow authorized users to generate a report of selected treatment events and health readings for a specified period.

#### Scenario: Generate report for a period
- **WHEN** an authorized user requests a report for a valid date range
- **THEN** the system produces a report containing the selected patient's relevant recorded data and date context
