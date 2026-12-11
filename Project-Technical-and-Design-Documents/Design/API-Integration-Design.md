# API Integration Design

## Endpoint Catalog
| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/doctors` | List active doctors with filters |
| `GET` | `/api/v1/doctors/{id}/availability` | Return bookable slots |
| `POST` | `/api/v1/appointments` | Create an appointment idempotently |
| `PATCH` | `/api/v1/appointments/{id}` | Cancel or reschedule an appointment |
| `GET` | `/api/v1/patients/{id}/appointments` | Read patient-scoped history |
| `POST` | `/api/v1/notifications/test` | Admin-only provider test |

## Request and Response Example
```json
POST /api/v1/appointments
{"doctor_id":"doctor-uuid","patient_id":"patient-uuid","starts_at":"2026-12-20T10:00:00Z","idempotency_key":"booking-123"}
```
```json
{"id":"appointment-uuid","status":"confirmed","doctor_id":"doctor-uuid","patient_id":"patient-uuid","starts_at":"2026-12-20T10:00:00Z"}
```

## Authentication
Require a short-lived JWT access token over HTTPS. Validate issuer, audience, expiry, signature, and required scopes. Resolve resource ownership server-side; never trust patient or role identifiers supplied only in the request body.

## Error Responses
```json
{"error":{"code":"appointment_conflict","message":"The selected time is no longer available.","correlation_id":"abc123"}}
```
Use `422` for malformed fields, `401` for missing/invalid identity, `403` for insufficient role, `404` for inaccessible or missing resources, `409` for state conflicts, and `503` for unavailable external providers.
