## ADDED Requirements

### Requirement: Users can identify and add medication
The system SHALL support medication entry by manual details and available catalog lookup, and SHALL allow a permitted user to review and save the selected medication to a patient's plan. Barcode scanning is outside this change.

#### Scenario: Add medication from catalog
- **WHEN** a permitted user selects a catalog result and confirms the medication details
- **THEN** the system saves the medication identity to the patient's treatment draft or course

#### Scenario: Catalog lookup is unavailable
- **WHEN** catalog lookup cannot return results
- **THEN** the system allows manual entry and communicates that lookup was unavailable

