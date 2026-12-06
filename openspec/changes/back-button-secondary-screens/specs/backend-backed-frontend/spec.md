## ADDED Requirements

### Requirement: Secondary screens offer an icon-only back action

The tracking frontend SHALL display an icon-only button with an accessible Back name on screens outside the available bottom navigation. The overview SHALL remain the root screen.

#### Scenario: Secondary screen opened within the workspace

- **WHEN** a user opens a secondary screen from within the workspace
- **THEN** the back button returns to the originating screen

#### Scenario: Secondary screen opened from a direct link

- **WHEN** a user opens a secondary screen without an in-app history entry
- **THEN** the back button opens the overview or, for the camera, its parent monitoring screen

#### Scenario: Screen appears in the bottom navigation

- **WHEN** a screen is available as a bottom navigation tab
- **THEN** it has no secondary screen back button

#### Scenario: Event editor opened from regular events

- **WHEN** a user opens an event editor from the regular events list
- **THEN** its back button returns to the list without saving the draft
