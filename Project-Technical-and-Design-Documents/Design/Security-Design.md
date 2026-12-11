# Security Design

## Authentication
Use OIDC or an approved identity provider for interactive users and short-lived JWT access tokens for API calls. Rotate signing keys, validate issuer/audience, and use refresh-token rotation where applicable.

## Role-Based Access Control
Define least-privilege roles such as patient, doctor, clinic staff, and administrator. Enforce both role and resource scope at the service boundary. Deny by default and test every sensitive endpoint with positive and negative cases.

## Secret Management
Keep JWT keys, provider credentials, and database credentials in a managed secret store or protected environment configuration. Never commit tokens, print them in logs, or return them through health endpoints.

## Audit Logging
Record authentication changes, schedule edits, appointment state changes, exports, administrative access, and notification configuration changes. Store actor, action, resource, timestamp, result, and correlation ID while excluding clinical payloads and secrets.

## Data Protection
Use TLS in transit, encryption at rest, field-level protection for sensitive data where needed, retention limits, backup encryption, and controlled export workflows. Minimize notification content and redact identifiers from application logs.

## Threat Controls
Apply rate limits, CSRF protection where cookie auth is used, input validation, dependency scanning, security headers, provider timeouts, and incident response procedures. Perform threat modeling before enabling new integrations.
