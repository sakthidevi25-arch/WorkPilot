# High-Level Architecture

## System Architecture
NetraCare is modeled as a web application with a React frontend, a FastAPI backend, domain services, agent orchestration for assistive workflows, a retrieval-augmented knowledge layer, a relational database, and controlled external integrations.

```mermaid
flowchart LR
    UI[React Web Frontend] --> API[FastAPI API]
    API --> AUTH[Authentication and RBAC]
    API --> DOMAIN[Clinic Domain Services]
    DOMAIN --> DB[(Relational Database)]
    API --> AGENT[Agent Orchestration]
    AGENT --> RAG[RAG Retrieval Layer]
    RAG --> VEC[(Vector Store)]
    RAG --> DOCS[(Indexed Documents)]
    DOMAIN --> EXT[Notification and Clinic Integrations]
    API --> AUDIT[(Audit Log)]
```

## Frontend
The React client owns navigation, forms, accessibility, optimistic status feedback, and API error presentation. It must not contain authorization decisions or provider secrets.

## FastAPI Backend
FastAPI exposes versioned HTTP contracts, validates payloads with typed schemas, applies authentication and role checks, coordinates transactions, and returns correlation IDs for support.

## Agent Orchestration
Agents are optional assistants for tasks such as document search or operational analysis. They use explicit tools and bounded context; they do not bypass authorization or directly mutate clinical data without a reviewed service operation.

## RAG Integration
Approved documents are chunked, embedded, indexed, retrieved with metadata filters, and returned with citations. Retrieval is advisory and must not be used as the source of truth for patient records.

## Database and External Integrations
The relational database is authoritative for users, patients, clinicians, schedules, appointments, and notification state. External providers are accessed through adapters with timeouts, retries, circuit breaking, and redacted logs.
