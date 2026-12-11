# Low-Level Design

## Application Components
- `api`: HTTP routers, authentication dependencies, request validation, and response mapping.
- `services`: booking, scheduling, notification, patient, and audit business services.
- `models`: ORM entities and relationships.
- `repositories`: persistence queries and transaction boundaries.
- `integrations`: provider adapters for messaging and clinic systems.
- `agents`: bounded tools for retrieval and non-authoritative assistance.

## Agent Responsibilities
Agents may classify requests, retrieve approved documentation, summarize operational records, or draft responses. They must return citations where applicable, refuse unsupported clinical conclusions, and call domain services rather than write directly to the database.

## Service Classes
`AppointmentService` validates availability and booking conflicts; `ScheduleService` projects working hours and overrides; `NotificationService` writes outbox records and manages delivery state; `AuditService` records security-relevant actions; `PatientService` enforces patient access boundaries.

## Request/Response Flow
1. The client sends a request with an access token and correlation ID.
2. FastAPI validates the schema and resolves the current user and role.
3. The domain service loads scoped records and opens a short transaction.
4. The service commits authoritative state and publishes an outbox event.
5. The API maps the result to a stable response schema.

## Error Handling
Use structured errors with a code, safe message, correlation ID, and optional validation details. Roll back failed transactions, never return stack traces or secrets, and map provider failures to retryable or non-retryable categories.
