## ADDED Requirements

### Requirement: Calendar occurrences have cards and a details screen

The day calendar SHALL render each occurrence in a separate card with its scheduled time, title, status and a button to open its details.

#### Scenario: Open a scheduled occurrence

- **WHEN** a user opens a card from the selected calendar day
- **THEN** a dedicated screen displays the corresponding occurrence with its details and the actions available to the current user
- **AND** the back button returns to the same calendar day

#### Scenario: Open an occurrence directly

- **WHEN** a user opens a details link for an accessible patient and an existing occurrence
- **THEN** the screen loads that occurrence on the specified day
- **AND** the back button opens that patient's calendar day

#### Scenario: The occurrence is unavailable

- **WHEN** the current profile lacks access or the loaded day no longer includes the occurrence
- **THEN** the screen reports that the event is unavailable and offers back navigation
