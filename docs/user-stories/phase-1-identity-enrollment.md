# Phase 1: Identity, enrollment and authentication

**Goal:** admins can sign in, create enrollment tokens, and agents can enroll against an IP-keyed machine registry with auditing.
**Status:** Stories drafted (awaiting approval)

## Decisions this phase depends on

These are **Proposed** defaults. They are not final until you approve them, and then they are recorded in `.claude/OPEN_DECISIONS.md` and `CLAUDE.md`.

| Item | Proposed |
|---|---|
| A. IP scope | One organization, one network; globally unique IP primary key |
| B. Reported IP | One primary IPv4 from the default-route interface; loopback, link-local, VPN, virtual and container interfaces skipped; IPv6 deferred |
| C. IP change | New IP creates a new machine row; old row is kept with history and becomes offline after missed heartbeats; no merge |
| D. Registration/auth | Supabase Auth admin users; one-time expiring enrollment tokens; no multi-tenancy |

Baseline reminder: `machines.ip_address` (INET) is the primary key; there is no `machine_id`. `agent_id` identifies an agent credential only.

## Stories

### P1-US01: Admin sign-in

**Track:** [BE] [Contract]

As an **Admin**, I want to sign in with my account, so that only authorized people see monitoring data.

Acceptance criteria:
- Unauthenticated requests to dashboard endpoints return 401.
- A valid Supabase Auth session grants access; an expired or invalid token returns 401.
- The Express API verifies the token itself; the browser never uses a service-role key.

### P1-US02: Machine registry keyed by IP

**Track:** [BE] [Contract]

As an **Admin**, I want machines stored with their IP address as the unique identity, so that I can select a machine by IP.

Acceptance criteria:
- `machines.ip_address` is an `INET` primary key; no other machine identifier column is the key.
- Machine-scoped tables reference `machines.ip_address` by foreign key.
- Invalid IP strings are rejected by API validation and by the database type.
- Hostname and OS are stored as metadata only.

### P1-US03: Create enrollment token

**Track:** [BE] [Contract]

As an **Admin**, I want to generate a one-time enrollment token with an expiry, so that I control which agents can join.

Acceptance criteria:
- The plaintext token is shown once at creation; only a hash is stored.
- A token has an expiry time and a used/revoked state.
- Tokens are never written to logs.

### P1-US04: Agent enrollment

**Track:** [BE] [Contract]

As an **Agent**, I want to exchange a valid enrollment token for a long-lived credential, so that I can authenticate future requests.

Acceptance criteria:
- A valid, unexpired, unused token yields an `agent_id` and credential; the token is then marked used.
- Reusing a token, an expired token, a revoked token, or a malformed token returns an error and creates nothing.
- Only a hash of the credential is stored server-side.

### P1-US05: Agent claims its IP

**Track:** [BE]

As an **Agent**, I want to register the machine's reported primary IPv4, so that the machine appears in the dashboard.

Acceptance criteria:
- First report of an unknown IP creates a machine row linked to the agent.
- The same agent reporting the same IP again creates no duplicate.
- Loopback, link-local and non-IPv4 values are rejected (per proposed B).

### P1-US06: IP change creates a new machine

**Track:** [BE]

As an **Admin**, I want an IP change to create a separate machine record, so that old history is never silently moved or merged.

Acceptance criteria:
- The same enrolled agent reporting a new IP creates a new machine row; the old row and its data remain unchanged.
- Each claim writes an audit row (agent_id, old IP, new IP, timestamp).
- The old row is not deleted or re-keyed.

### P1-US07: IP collision protection

**Track:** [BE]

As an **Admin**, I want conflicting IP claims rejected and flagged, so that one machine cannot hijack another's identity.

Acceptance criteria:
- A different agent claiming an IP held by an active agent is rejected and recorded for admin review.
- Unauthenticated claims are rejected with 401.

### P1-US08: Revoke an agent

**Track:** [BE] [Contract]

As an **Admin**, I want to revoke an agent credential, so that a lost or compromised installation can no longer send data.

Acceptance criteria:
- A revoked credential receives 401 on all agent endpoints.
- Revocation is audited and does not delete the machine row or its history.

## Out of scope
Metric collection and ingestion (Phase 2), dashboard pages beyond sign-in (Phase 3), multi-tenancy, per-user machine ownership, IPv6, credential rotation UI.
