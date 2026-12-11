# NetraCare Technical and Design Documentation

This branch contains technical proposals, design references, and knowledge-transfer material for the NetraCare eye clinic sample application. It is intentionally maintained separately from application code so design decisions can be reviewed without changing runtime behavior.

## Structure
- `RFC/`: versioned feature proposals and decision records.
- `Design/`: architecture, component, data, integration, and security designs.
- `KT/`: practical onboarding, deployment, and operational handover material.

## Naming Conventions
RFCs use `RFC-NNN-Descriptive-Title.md`. Design and KT documents use stable, descriptive Pascal-style names with hyphens. Dates use ISO 8601 format (`YYYY-MM-DD`).

## Creating an RFC
Copy the RFC template in `RFC/README.md`, assign the next number, identify assumptions, describe database/API impact, request reviewers, and keep the status as `Draft` until approval is recorded.

## Updating Design Documents
Update the relevant design document when an interface, dependency, data relationship, security control, or deployment topology changes. Include a short change note and link the supporting RFC or decision.

## Maintaining KT Documents
Validate KT steps against the current application and development environment. Replace obsolete commands, record prerequisites, and add a troubleshooting entry when a recurring operational issue is discovered.

> All NetraCare capabilities described as proposed or illustrative must be verified against implementation before being treated as production behavior.
