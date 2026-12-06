## ADDED Requirements

### Requirement: Patient monitoring is opt-in

The frontend SHALL enable patient monitoring only when built with `VITE_PATIENT_MONITORING_ENABLED=true`. The current role checks SHALL apply when monitoring is enabled.

#### Scenario: Monitoring is off by default

- **WHEN** a user opens the application with the flag missing or set to a value other than `true`
- **THEN** the overview omits monitoring, and the demo notification center omits monitoring and call examples
- **AND** opening `#devices` or `#camera` displays the overview

#### Scenario: Monitoring is enabled

- **WHEN** a manager opens the application built with the flag set to `true`
- **THEN** the overview provides access to monitoring and the camera view
- **AND** the demo notification center shows the existing monitoring and call examples
