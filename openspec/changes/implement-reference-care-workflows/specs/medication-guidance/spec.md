## ADDED Requirements

### Requirement: Medication guidance shows source context
The system SHALL present available medication instructions with their source and SHALL distinguish unavailable or incomplete information from verified content.

#### Scenario: Display sourced instructions
- **WHEN** instructions are available from a configured source
- **THEN** the user can view the instructions with source attribution

#### Scenario: Instructions are unavailable
- **WHEN** no instruction source is available for a medication
- **THEN** the system communicates that no sourced instructions are available and does not present generated advice as official guidance
