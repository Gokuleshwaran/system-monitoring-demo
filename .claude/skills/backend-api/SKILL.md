---
name: backend-api
description: Use when implementing Express APIs, agent ingestion, authentication, machine management, queries, alerts, or recommendations.
---

# Backend API skill

## Architecture

- Express + Node.js + TypeScript.
- Backend is the trusted boundary between agents, dashboard users, and Supabase.
- Agents send outbound HTTPS requests to backend.
- Dashboard calls backend APIs.
- No direct agent/browser access to Supabase service-role credentials.

## Machine identity

- IP address is the machine primary key.
- Do not create or use a separate machine_id.
- Machine-scoped route parameters and records identify machines by IP.
- New IP -> new machine record under current approved policy; do not migrate old metrics or silently mutate primary keys.
- `agent_id` is an agent installation/authentication identity, not machine identity.
- IP uniqueness scope and duplicate-IP conflict policy remain unresolved; do not invent them.

## API responsibilities

Expected capabilities:
- Agent enrollment/authentication and credential lifecycle.
- Heartbeat and configuration retrieval.
- Metric batch ingestion.
- Process snapshot ingestion.
- Machine inventory and details.
- Latest and historical metric queries.
- Process queries.
- Alerts and recommendations.

The exact endpoint contracts remain open. Do not treat route examples in planning notes as final.

## Implementation requirements

- Validate every request at runtime (e.g. shared schema package).
- Authenticate agents independently from dashboard users.
- Authorize dashboard users against machine ownership/team scope.
- Use idempotency keys/batch IDs and database constraints for ingestion.
- Validate timestamps, numeric ranges, payload sizes, and supported metric shapes.
- Return explicit acknowledgements and errors so the agent queue can safely retry.
- Normalize and validate IP input consistently; account for IPv6 path encoding.
- Use parameterized queries / safe Supabase client calls.
- Add rate limits, structured logs, request IDs, and safe error handling.
- Never log credentials or sensitive process details.
- Do not allow arbitrary remote commands.

## Before coding

Read OPEN_DECISIONS.md and obtain approval for auth model, enrollment flow, tenant scope, API contracts, payload schema, pagination, and IPv6 URL strategy.
