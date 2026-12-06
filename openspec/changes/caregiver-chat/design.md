## Design

The tracking role picker and chat at base revision `536193f` define the interaction. Show the existing composer in the guest caregiver preview. Route only chat submission through the existing mutation runner in that preview. The standard caregiver and manager layouts already use that composer. The chat continues to use its existing read, polling, error and refresh behavior.

Add an optional `demoCaregiver` flag to the OpenAPI tracking chat POST and GET schemas. Accept the flag only from the guest account acting as manager of the requested profile. Keep the actual author ID and persist the flag with the demo display name. Legacy messages default to the regular sender, and old request IDs keep their original fingerprints. Demo writes use a distinct fingerprint for the same text.

## Verification

Trace role and profile checks on both sides. Verify sending, attribution across screens, reload, recoverable errors, duplicate prevention, access rejection and regular chat behavior. Compare production bundle sizes using the same build configuration.
