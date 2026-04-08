# Verify

Verification runs after all writes and queue decisions.

## Minimum Checks

1. Fact-to-doc consistency for changed claims
2. Referenced paths exist
3. Referenced scripts or commands still exist in the repository
4. No unresolved ownership conflicts remain
5. No intended target document was silently skipped
6. No high-risk document was auto-written

## Blocking Failures

- missing evidence for a changed claim
- stale high-risk approval attempts
- intended target documents silently skipped
- unresolved competing ownership for the same document

Do not call the run complete while blocking verification failures remain.

## Response Requirements

The final response must summarize:

- repository snapshot if it mattered for approval
- docs updated
- docs awaiting approval, if any
- docs skipped with reasons
- unresolved risks
