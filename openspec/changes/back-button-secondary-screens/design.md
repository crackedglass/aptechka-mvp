## Context

The request applies to the tracking and demo layouts at base revision `536193f`. Use the existing round icon style and back chevron as the visual reference.

## Decisions

- Render the shared native button with the accessible name «Назад» and a chevron. Reuse the existing focus styling.
- Derive tracking visibility from the actual bottom navigation and the resolved, role-aware screen. Show the button above the secondary screen.
- Mark tracking history entries created by in-app navigation. The button returns through that history, with overview as the direct-link fallback and monitoring as the fallback for a direct camera link. The role picker opened from the workspace returns to the current screen.
- Use the existing cancel behavior for the regular event editor.
- Keep established return destinations in the demo. Supply a back button for secondary screens without one.

## Verification

Check icon-only rendering, keyboard activation, primary navigation, in-app return and direct links. Exercise patient layout and both monitoring flag values without real API writes.
