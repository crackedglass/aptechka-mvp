## ADDED Requirements

### Requirement: Caregiver chat messages

The tracking workspace SHALL permit caregivers to send messages in the chat for their assigned profile. The guest manager MAY also send demo caregiver messages from the caregiver layout of their managed profile.

#### Scenario: Guest sends from the caregiver layout

- **WHEN** a guest manager opens the caregiver layout and sends a nonblank message in the chat
- **THEN** the selected profile's chat stores the message and marks it as sent by «Сиделка (демо)»
- **AND** the manager layout displays that message as incoming

#### Scenario: Caregiver sends from their assigned profile

- **WHEN** an assigned caregiver sends a message
- **THEN** the chat stores it under their account and displays their name

#### Scenario: Demo sender is unavailable to other memberships

- **WHEN** a caller other than the guest manager of the profile requests a demo caregiver send
- **THEN** the server rejects the request
