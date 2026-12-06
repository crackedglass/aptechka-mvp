## 1. Coverage map and integration boundaries

- [x] 1.1 Map each reference screen and workflow to the active frontend route/component and existing backend endpoint; record confirmed gaps in this change.
- [x] 1.2 Identify reference components not used by the active application and define the minimal navigation/API integration needed for each in-scope workflow.
- [x] 1.3 Confirm which existing API operations cover daily plans, recurring care events, medication courses, stock, vital readings, and permissions; do not duplicate covered behavior.

## 2. Integrate existing care workflows

- [x] 2.1 Integrate manual and local catalog medication intake with the existing treatment-plan API. Barcode scanning and OCR are deferred.
- [ ] 2.2 Integrate medication guidance and health-monitoring views with available sourced instructions, readings, and threshold APIs.
- [ ] 2.3 Integrate stock and care-event reference screens with existing patient-scoped APIs and active navigation.
- [ ] 2.4 Show clear unavailable/setup states for catalog, device, and appointment providers that are not configured.

## 3. Persisted shopping and purchase tracking

- [ ] 3.1 Define patient-scoped shopping item persistence and additive migration, reusing computed shortage results as suggestions.
- [ ] 3.2 Add authorized API operations to create/update/remove shopping items and record purchase status and acquired quantity.
- [ ] 3.3 Connect purchase receipt to stock updates without double-counting or losing purchase history.
- [ ] 3.4 Build the active shopping workflow for reviewing shortages, editing the list, recording purchases, and sharing within existing care permissions.

## 4. Doctor reports

- [ ] 4.1 Define the report date range, included persisted treatment/occurrence and health-reading fields, and output format.
- [ ] 4.2 Add an authorized, patient-scoped report query/operation using bounded date ranges.
- [ ] 4.3 Integrate the report screen with the backend and make the result printable or downloadable in the agreed format.

## 5. Acceptance and rollout

- [ ] 5.1 Check each in-scope capability scenario against the integrated flows and add/update focused coverage for changed behavior.
- [ ] 5.2 Review patient authorization, API compatibility, migration ordering, and provider-unavailable behavior across the added workflows.
