## ADDED Requirements

### Requirement: External care integrations expose connection state
The system SHALL show whether a supported external care service or device is connected, unavailable, or awaiting setup, and SHALL not imply that data was synchronized when no successful sync occurred.

#### Scenario: Provider is not configured
- **WHEN** a user opens an integration that has no configured provider
- **THEN** the system shows that the integration is unavailable or requires setup

### Requirement: Appointment workflows report confirmed outcomes
The system SHALL represent appointment requests and bookings as pending until a configured provider confirms them.

#### Scenario: Appointment request is pending
- **WHEN** an appointment request is submitted but provider confirmation has not arrived
- **THEN** the system shows a pending state and does not present the appointment as booked

#### Scenario: Provider confirms appointment
- **WHEN** the configured provider confirms an appointment
- **THEN** the system records and displays the confirmed appointment details
