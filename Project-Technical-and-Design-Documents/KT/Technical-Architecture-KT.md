# Technical Architecture KT

## Objective
Explain how a request moves through the NetraCare technical layers.

## Prerequisites
Read the High-Level and Low-Level Design documents and understand HTTP, SQL transactions, JWTs, and asynchronous job processing.

## System Overview
The frontend sends typed HTTP requests to FastAPI. Dependencies authenticate the caller, routers validate input, services enforce business rules, repositories access the database, and integration adapters call external providers.

## Step-by-Step Request Trace
1. Browser adds the bearer token and correlation ID.
2. FastAPI verifies identity and role.
3. Service loads scoped entities in a short transaction.
4. Domain validation checks schedule, status, and conflicts.
5. Commit writes state and an outbox event.
6. Worker delivers external notifications and records status.

## Configuration Details
Document database pool sizing, worker concurrency, queue names, provider endpoints, timeout values, CORS origins, and feature flags per environment. Development and production settings must never share credentials.

## Common Issues and Troubleshooting
For transaction errors, rollback and close the session before reuse. For provider timeouts, inspect retry counters and circuit state. For missing citations, inspect document indexing and metadata filters.

## FAQ
**Can an agent write directly to the database?** No. Agents call approved tools and domain services.
