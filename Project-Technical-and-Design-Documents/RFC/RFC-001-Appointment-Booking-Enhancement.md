# RFC-001: Appointment Booking Enhancement

| Field | Value |
|---|---|
| Author | WorkPilot documentation team |
| Created | 2026-12-11 |
| Status | Draft |
| Scope | NetraCare eye clinic, illustrative sample |

> **Sample assumption:** This RFC is illustrative documentation for the NetraCare sample project. The proposed functionality is not evidence of an existing production capability.

## Business Requirement
Patients need a reliable way to find an eligible doctor, select an available appointment slot, and receive a clear confirmation without double booking.

## Current Implementation
Sample assumption: appointment booking is currently handled by an existing clinic workflow or manual process. The repository does not establish that a production booking API exists.

## Proposed Solution
Provide an availability search, temporary slot hold, confirmed booking, cancellation, and reschedule flow. Use an idempotency key and a transaction-level conflict check so only one patient receives a slot.

## Technical Changes
- Add a versioned FastAPI service boundary and typed request/response schemas.
- Add frontend validation, accessible status messages, and audit-friendly identifiers.
- Add background processing for notifications or reminders where appropriate.
- Keep feature flags available so the change can be released incrementally.

## Database Impact
Use additive migrations only. Add or extend tables with UUID identifiers, timestamps, status fields, and indexes for the primary search paths. Existing records must remain readable and reversible migrations must be documented before approval.

## API Impact
Introduce versioned endpoints under `/api/v1`. Preserve existing response contracts, return correlation IDs, and use `400` for validation, `401/403` for access control, `404` for missing resources, and `409` for scheduling conflicts.

## Security Considerations
Enforce tenant and role checks on every resource, avoid returning clinical data in logs, validate all user input, encrypt secrets, and record administrative changes in an audit log.

## Performance Considerations
Index appointment and schedule lookups, paginate collections, avoid N+1 queries, use idempotency keys for writes, and move external notification calls off the request path.

## Testing Approach
Cover schema validation, authorization, happy paths, conflict paths, migration compatibility, API contract tests, UI accessibility, and integration tests using isolated test data. Include retries and provider-failure tests where external systems are involved.

## Rollback Plan
Disable the feature flag, stop new writes through the new endpoints, drain background jobs, and run the documented backward-compatible migration rollback only after data reconciliation. Existing records and APIs must remain available.

## Approval Details
- Product owner: **TBD**
- Clinical/security reviewer: **TBD**
- Engineering reviewer: **TBD**
- Approval date: **TBD**
- Decision: **Pending review**
