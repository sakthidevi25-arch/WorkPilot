# Troubleshooting KT

## Objective
Give support engineers a safe first-response procedure for common NetraCare incidents.

## Prerequisites
Read-only log/metric access, correlation ID, deployment version, environment name, and the incident escalation contact.

## First Steps
1. Record the exact symptom, user role, timestamp, and correlation ID.
2. Check service health, recent deployments, database connectivity, and worker queue depth.
3. Reproduce only with synthetic data in a non-production environment.
4. Preserve relevant redacted logs and audit events.
5. Escalate suspected data exposure or authentication failures immediately.

## Common Issues
- **Backend offline:** verify the process, port, health endpoint, and environment configuration.
- **Booking conflict:** inspect schedule timezone, transaction logs, and duplicate idempotency keys.
- **Notification delayed:** inspect outbox status, provider response, retry schedule, and circuit breaker.
- **Unauthorized response:** validate token expiry, role mapping, and resource scope.
- **Slow search:** inspect database indexes, retrieval latency, vector-store health, and query limits.

## Configuration Details
Never request secrets in a ticket. Confirm secret references and rotation timestamps through the secret manager only.

## FAQ
**Can support manually edit appointment rows?** No. Use an approved service operation so validation and audit logging are preserved.

**What should be included in escalation?** Environment, version, timestamp, correlation ID, safe reproduction, impact, and actions already taken.
