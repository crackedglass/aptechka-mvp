## Why

The repository already has backend-backed daily tracking, recurring plans, procedures, stock, vital readings, and care-role permissions, while the reference prototype contains additional workflows that are not yet integrated into the production application. This change closes the highest-value gaps and connects the existing reference-style screens to persisted, patient-scoped APIs.

## What Changes

- Reuse existing daily tracking, treatment plan, stock, health, and permission APIs as foundations rather than rebuilding them.
- Integrate reference-style medication intake (manual and catalog), instruction, stock, monitoring, and integration screens with the current backend-backed application where appropriate.
- Add persisted editable shopping and purchase tracking beyond the existing computed shortage view.
- Add date-bounded doctor reports from persisted treatment and health data.
- Show explicit unavailable/setup states for external capabilities without configured providers.

## Capabilities

### New Capabilities
- `daily-care-workflows`: Close remaining gaps in daily plan, progress, notifications, and reference screen integration using existing tracking APIs.
- `treatment-planning`: Integrate reference-style medication and care-event planning with the existing recurring-plan and course APIs.
- `medication-intake`: Connect manual and catalog selection to backend-backed medication planning.
- `medication-guidance`: Show available medication instructions and source context in integrated medication views.
- `household-medication-stock`: Build on existing stock APIs with editable shopping and purchase workflows.
- `health-monitoring-and-reports`: Integrate existing readings and thresholds and add date-bounded doctor reports.
- `care-integrations`: Expose honest setup and connection states for external device and appointment workflows.

### Modified Capabilities

## Impact

- `frontend/src` reference-style screens and current tracking application/navigation/API adapters.
- Existing Spring Boot course, tracking, stock, health, and care-membership APIs; additive API and database changes only where current capabilities are missing.
- External catalog, pharmacy, device, and appointment services remain optional and require provider configuration; OCR and barcode scanning are deferred.
- Reference behavior in `references/aptechka-beta` is used as a product guide, not as a runtime dependency.
