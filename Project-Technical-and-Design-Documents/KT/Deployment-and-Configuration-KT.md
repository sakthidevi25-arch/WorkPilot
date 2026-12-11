# Deployment and Configuration KT

## Objective
Provide a repeatable deployment and configuration handover.

## Prerequisites
Container/runtime access, database credentials, secret-store access, DNS/TLS ownership, and an approved release artifact.

## Deployment Steps
1. Review the release notes and database migration plan.
2. Back up the database and verify restore readiness.
3. Apply additive migrations.
4. Deploy the backend and worker with health checks enabled.
5. Deploy the frontend with the matching API base URL.
6. Run smoke tests for login, availability, booking, cancellation, and notifications.
7. Monitor errors, latency, queue depth, and provider delivery status.

## Configuration Details
Configure `DATABASE_URL`, JWT issuer/audience, secret references, `CORS_ORIGINS`, external provider URLs, timeout/retry values, queue settings, and log level through the environment or secret manager.

## Common Issues and Troubleshooting
A failed health check usually indicates configuration, migration, or database connectivity. A CORS failure indicates an origin mismatch. A worker with no deliveries may have a queue or credential problem.

## FAQ
**Should production secrets be placed in `.env` committed to Git?** No. Use a managed secret store and rotate any exposed credential immediately.
