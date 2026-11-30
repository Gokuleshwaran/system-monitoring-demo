---
name: database-supabase
description: Use when designing Supabase PostgreSQL schemas, migrations, indexes, RLS, retention, or database queries.
---

# Database and Supabase skill

## Non-negotiable identity rule

- `machines.ip_address` is the machine primary key using PostgreSQL `INET` where appropriate.
- No separate `machine_id` column or UUID machine key.
- Every machine-scoped table references `machines.ip_address`.
- Never silently update a machine's primary key when an IP changes. Current policy: new IP -> new machine record; old metrics remain tied to old IP.
- `agent_id` may identify an agent installation and is not machine identity.

## Design procedure

1. Read `CLAUDE.md` and `OPEN_DECISIONS.md`.
2. Present an ERD and data dictionary before writing migrations.
3. Resolve IP uniqueness scope/collision policy with the user before production schema work. IP-only keys can collide across private networks.
4. Decide whether `INET` values are canonicalized and how they map to API strings.
5. Define foreign-key delete/update behavior explicitly. Avoid `ON UPDATE CASCADE` as a workaround for IP changes unless explicitly approved.
6. Add indexes for machine + timestamp queries, status lookups, and idempotency constraints.
7. Define UTC timestamp semantics.
8. Design batch idempotency and duplicate handling.
9. Estimate metric and process volume. The 30-day retention target requires cleanup and likely aggregation/partitioning decisions.
10. Separate high-frequency metrics from process snapshots if that improves query/storage behavior.
11. Create versioned SQL migrations; do not make undocumented manual schema edits.
12. Add tests for constraints, foreign keys, RLS, duplicate batches, IP change behavior, and retention jobs.

## Security

- Never expose service-role keys to browser or agent.
- Apply RLS where appropriate, while keeping server-side authorization checks.
- Scope machine visibility to approved user/team/organization ownership.
- Do not assume a globally unique private IP is safe for multi-tenant use.

## Unresolved

Do not invent the final schema, multi-tenant scope, metrics row model, process retention, or deletion policy. Present options and request approval.
