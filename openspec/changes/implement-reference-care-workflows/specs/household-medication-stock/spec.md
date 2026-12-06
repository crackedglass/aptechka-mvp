## ADDED Requirements

### Requirement: Users manage patient household stock
The active application SHALL use existing patient-scoped stock APIs and permissions for inventory views and updates; this change SHALL NOT add a parallel stock model.

#### Scenario: Update stock quantity
- **WHEN** a permitted user records a stock addition or usage
- **THEN** the system persists the resulting quantity for that patient and medication

### Requirement: Shopping list supports replenishment
The system SHALL allow permitted users to create and update a patient-linked shopping list from medication needs, including quantity and purchase status.

#### Scenario: Mark an item purchased
- **WHEN** a permitted user marks a shopping item purchased
- **THEN** the item status is persisted and the user can record the acquired quantity into stock

### Requirement: Shopping list sharing respects access
The system SHALL allow a shopping list to be shared with authorized care members and SHALL enforce patient access permissions when viewing or changing shared items.

#### Scenario: Unauthorized user opens shared list
- **WHEN** a user without access to the patient requests the list
- **THEN** the system denies access to the list contents
