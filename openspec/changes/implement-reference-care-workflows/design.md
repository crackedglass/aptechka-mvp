## Context

The current application already includes Spring Boot APIs and persistence for care memberships and permissions, treatment courses and doses, recurring occurrence tracking, stock, vital readings, and thresholds. The frontend also contains reference-style components for medication intake, instructions, stock, monitoring, reports, and integrations, but those components are not all part of the active backend-backed application. The implementation gap is primarily integration and missing persisted workflows, not a wholesale rebuild.

### Coverage map

| Reference workflow | Existing frontend/backend coverage | Confirmed gap |
| --- | --- | --- |
| Daily plan, progress, dose report, notifications | Active `TrackingApp`/`TrackingPatient`; tracking API persists occurrences, reports and inbox state | Reference-style home/summary screens are not all routed into active app |
| Recurring plans, procedures, courses | Active plan UI and backend tracking/course APIs | Reference-specific editor/intake paths are not integrated; avoid new schedule persistence |
| Medication intake | Reference components, local catalog and existing tracking-plan API | Manual and catalog intake integrated; OCR and barcode scanning deferred |
| Medication instructions | Reference UI and local/catalog helpers | No evidence of active backend-sourced instruction integration |
| Household stock | Active stock APIs with role permissions; reference stock screens | Existing computed shopping shortages are read-only; no editable/persisted shopping/purchase lifecycle |
| Health monitoring | Active health reading and threshold APIs | Reference monitoring UI not integrated; no date-bounded doctor report endpoint |
| Devices and appointments | Reference UI/provider helpers only | No configured production provider or persisted confirmed appointment workflow; show unavailable/setup state |

Existing API foundations include `/api/patients/{patientId}/courses`, `/schedule`, `/shopping`, `/stock`, vital-reading and threshold operations, plus `/api/tracking/patients/{patient}/day`, `/plans`, and `/inbox`. Care access is enforced through the existing `CareService` and permissions. The `/shopping` operation currently computes shortages and does not persist user-edited list items or purchases.

## Goals / Non-Goals

**Goals:**
- Map existing frontend components to available APIs and integrate supported workflows into the active application.
- Add only missing persistence and APIs, with patient-scoped authorization consistent with current care permissions.
- Implement persisted shopping/purchase tracking and doctor reports as the principal new workflows.
- Present unavailable provider states honestly and require users to review medication details before saving.

**Non-Goals:**
- Rebuild existing tracking, recurring-plan, stock, vital-reading, or role-permission behavior.
- Add fake/demo state or claim external transactions, device sync, or bookings without provider confirmation.
- Provide diagnosis or individualized treatment advice.

## Decisions

- **Audit before extending.** Map each reference workflow to active frontend routes and backend endpoints, then add only the missing behavior. This avoids duplicate models and APIs. Alternative: port all prototype modules as-is; rejected because much of the same domain behavior is already server-backed.
- **Keep the backend as source of truth.** Frontend reference components use typed API adapters and persisted endpoints for patient data. Local state is limited to drafts and transient UI state.
- **Prioritize concrete gaps.** Persist shopping items and purchase status, then generate date-bounded reports from stored records; integrate medication intake/guidance and monitoring with existing APIs where possible.
- **Respect existing permission checks.** New patient-scoped endpoints use the care membership service and narrow permissions; do not introduce a parallel role system.
- **Keep integrations behind explicit provider state.** Without configuration, UI reports setup/unavailable status. OCR is deferred; catalog and manual medication details remain editable until user confirmation.

## Risks / Trade-offs

- [Existing components may not match active app data shapes] → Adapt through typed API boundary modules and map models explicitly.
- [Scope may reveal further gaps during integration] → Add those only after confirming the reference flow and existing API gap; revise specs before widening scope.
- [External provider configuration may be absent] → Keep integrations optional and expose unavailable states.
- [Reports combine sensitive health data] → Apply patient access checks and bound report queries by explicit date range.

## Migration Plan

1. Map existing coverage and finalize endpoint/data gaps before implementation.
2. Add additive migrations and backward-compatible endpoints for persisted shopping and reports.
3. Integrate frontend slices against existing and new APIs; deploy backend before UI that depends on new endpoints.
4. Roll back by disabling new entry points and reverting application code; retain additive schema objects until separately reviewed.

## Open Questions

- Which report format is required (downloadable PDF, printable view, or both)?
- Should shopping lists be shared only with care-circle members, or support external links?
- Which catalog/device/appointment providers will be configured for production?
