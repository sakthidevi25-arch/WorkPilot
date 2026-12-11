# Application Overview KT

## Objective
Help a new engineer understand the NetraCare sample application and its main user journeys.

## Prerequisites
Git, Python 3.12, Node.js, access to the development repository, and a non-production environment configuration.

## System Overview
The React frontend calls FastAPI endpoints. Domain services manage patients, doctors, schedules, appointments, and notifications. The relational database is authoritative; optional agent and RAG services support search and documentation workflows.

## Step-by-Step
1. Start the backend and verify `/health`.
2. Start the frontend and sign in with a test account.
3. Select a doctor and inspect availability.
4. Create or cancel a test appointment.
5. Review audit and notification status in the administrative view.

## Configuration Details
Use environment variables for API base URL, database URL, JWT issuer/audience, CORS origins, provider mode, and log level. Keep secrets outside source control.

## Common Issues and Troubleshooting
Check backend logs and correlation IDs first. For failed availability, verify schedule seed data and timezone configuration. For missing UI data, confirm the API base URL and user role.

## FAQ
**Is RAG authoritative for appointments?** No. It is advisory; appointment state comes from the database.

**Where should a feature be added?** Put business rules in a service, not in the React component or router.
