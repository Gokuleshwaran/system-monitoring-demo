# System Monitoring Dashboard: Architecture

Status: Draft for review. Source of constraints: `../../CLAUDE.md`. Unresolved items: `../../.claude/OPEN_DECISIONS.md`.

Labels used in this document:
- **Baseline**: already agreed in CLAUDE.md / OPEN_DECISIONS.md.
- **Proposed**: recommended, not yet approved. Not final until you approve it.
- **Open**: undecided; the letter refers to the item in OPEN_DECISIONS.md.

---

## 1. Purpose and scope

A centralized, on-premise platform to monitor authorized physical machines and VMs (Windows and Linux). Admins view CPU, memory, GPU (where supported), disk, network, system details, processes, history, alerts and recommendations in a web dashboard. Release 1 is **read-only**: no process killing, file changes, host changes or remediation.

## 2. Architecture principles (Baseline)

1. Data path is **Agent -> Express API -> Supabase PostgreSQL**; the dashboard path is **Next.js -> Express API**.
2. The agent never connects to Supabase. The browser never connects to agents or to Supabase directly.
3. Only the Express API holds Supabase service-role credentials.
4. **The machine's IP address is its primary key and identity.** No `machine_id`. A new reported IP creates a new machine record; old history stays with the old IP.
5. `agent_id` identifies an agent installation/credential for authentication and audit only. It is never machine identity.
6. All timestamps are UTC; original sample times are preserved on replay.
7. Unsupported or unavailable metrics are stored as unavailable, never as zero.
8. No remote command execution, no process control, no collection of command-line arguments or environment variables.

## 3. System context

```
                         ON-PREMISE NETWORK
 ┌──────────┐   HTTPS    ┌───────────────────────── Server host ────────────────────────┐
 │  Admin   │───────────▶│  Next.js dashboard ──▶ Express API ──▶ Supabase PostgreSQL     │
 │ (browser)│            │    (apps/web)            (apps/api)      + Supabase Auth       │
 └──────────┘            └──────────────────────────────▲────────────────────────────────┘
                                                         │ outbound HTTPS from agents
        ┌────────────────┬───────────────┬───────────────┴──┐
   ┌────┴─────┐    ┌─────┴────┐    ┌─────┴────┐        ┌────┴─────┐
   │ Windows  │    │ Windows  │    │  Linux   │        │  VM      │
   │ agent    │    │ agent    │    │  agent   │        │  agent   │
   │ 10.0.0.11│    │ 10.0.0.12│    │ 10.0.0.20│        │ 10.0.0.30│
   └──────────┘    └──────────┘    └──────────┘        └──────────┘
```

Agents only make outbound connections. Nothing connects inbound to a monitored host.

## 4. Component architecture

```
┌──────────────────────────── apps/agent ─────────────────────────────┐
│ Scheduler ─▶ Collectors (cpu, mem, disk, net, gpu*, sys, processes)  │
│                 │  OS-neutral interface; Windows impl, Linux impl    │
│                 ▼                                                    │
│         Normalizer + validator ─▶ Batcher ─▶ SQLite queue (bounded)  │
│                                                    │                 │
│  IP selector     Enrollment/credential store       ▼                 │
│  (default-route) (OS-protected)            HTTPS client (backoff)    │
└────────────────────────────────────────────────────┬────────────────┘
                                                     │
┌──────────────────────────── apps/api ──────────────▼────────────────┐
│ Middleware: HTTPS, request id, structured logging, rate limit        │
│ ┌──────────────┐ ┌───────────┐ ┌────────────┐ ┌──────────────────┐  │
│ │ Admin auth   │ │ Agent auth│ │ Enrollment │ │ Machine registry │  │
│ │ (Supabase    │ │ (hashed   │ │ (one-time  │ │ (IP-keyed, audit)│  │
│ │  JWT verify) │ │  credential)│ │  tokens)  │ │                  │  │
│ └──────────────┘ └───────────┘ └────────────┘ └──────────────────┘  │
│ ┌──────────────┐ ┌───────────┐ ┌────────────┐ ┌──────────────────┐  │
│ │ Ingest       │ │ Query     │ │ Rules      │ │ Retention jobs   │  │
│ │ (validate,   │ │ (latest,  │ │ engine     │ │ (30-day cleanup, │  │
│ │  idempotent) │ │  history) │ │ (alerts,   │ │  aggregation)    │  │
│ │              │ │           │ │  recs)     │ │                  │  │
│ └──────────────┘ └───────────┘ └────────────┘ └──────────────────┘  │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ service-role (server only)
                      ┌────────▼─────────┐        ┌───────────────────┐
                      │ Supabase Postgres│        │ Supabase Auth     │
                      └──────────────────┘        └───────────────────┘
┌──────────────────────────── apps/web ───────────────────────────────┐
│ Pages: Overview, Machine detail, History, Processes, Alerts,         │
│ Recommendations, Settings   ·   API client   ·   5 s polling         │
└──────────────────────────────────────────────────────────────────────┘

packages/shared-types · packages/validation · packages/api-contracts
(used by agent, api and web; no package depends on an app)
```
`*` GPU only where supported.

## 5. Monorepo layout and dependency rules

Layout (Baseline direction; final confirmation happens in Phase 0):

```
apps/{web,api,agent}
packages/{shared-types,validation,api-contracts}
supabase/{migrations,seed.sql}
infrastructure/{docker,scripts}
.github/workflows   .claude/   docs/
CLAUDE.md  package.json  pnpm-workspace.yaml  tsconfig.base.json
```

Rules:
- Apps may import from `packages/*`. Packages never import from apps.
- Apps never import from each other; they communicate through `api-contracts`.
- Request/response schemas are defined once (validation + contracts) and reused by agent, API and web.
- No Supabase client or service-role key in `apps/web` or `apps/agent`.

## 6. Key runtime flows

### 6.1 Enrollment (Proposed, decision D)
```
Admin            Dashboard/API                    Agent
  │ create token ──▶│ store hash+expiry              │
  │◀─ show once ────│                                │
  │ (copy token to host)                             │
  │                 │◀── enroll(token, ip, host) ────│
  │                 │ verify unused/unexpired        │
  │                 │ create agent_id + credential   │
  │                 │ mark token used, audit         │
  │                 │──── agent_id + credential ────▶│ store protected
```

### 6.2 Ingest with idempotency (Proposed, decisions E/F)
```
Agent                      API                          Postgres
 │ sample (2 s) → batch(5 s) → SQLite
 │── POST batch {batch_id, ip, samples[]} ─▶│ authenticate agent
 │                          │ validate schema + ranges
 │                          │ agent may report this ip? (6.5/6.6)
 │                          │── insert, unique(batch_id) ──▶│
 │◀── ack only after commit ─│
 │ delete batch from SQLite
```
Duplicate `batch_id` returns success without storing twice. No ack means the batch stays queued.

### 6.3 Offline replay
Agent cannot reach API -> batches stay in the bounded SQLite queue -> retries use bounded exponential backoff -> on recovery batches are sent oldest first with original sample timestamps. Overflow policy is **Open (G)**; proposed: drop oldest detailed samples first, keep heartbeats, record a gap marker.

### 6.4 Dashboard latest-metrics poll (Proposed, decision I)
```
Browser ─ GET machine list ─▶ API ─▶ Postgres        (admin JWT verified by API)
Browser ─ GET latest(ip) every ~5 s ─▶ API ─▶ Postgres
```
Polling first; SSE/WebSocket/Realtime are not introduced without a trade-off discussion.

### 6.5 IP change (Proposed, decision C)
```
Agent (agent_id=A) was 10.0.0.11 -> now reports 10.0.0.50
API: A authenticated, 10.0.0.50 not held by another active agent
  -> create machines row 10.0.0.50
  -> write agent_ip_audit(A, 10.0.0.11, 10.0.0.50, time)
  -> 10.0.0.11 row untouched; marked offline after missed heartbeats
```
No history is moved or merged; no primary key is updated.

### 6.6 IP collision (Proposed, decision C)
A different agent claims an IP held by an active agent -> rejected, recorded for admin review, no data written.

## 7. Data architecture (conceptual, Proposed, decision E)

Not final DDL. Table and column details are decided in Phase 1/2 with approval.

```
machines (ip_address INET PK, hostname, os, status, first_seen, last_seen)
agents (agent_id PK, credential_hash, current_ip FK -> machines.ip_address,
        status, created_at, revoked_at)
enrollment_tokens (token_hash, expires_at, used_at, revoked_at, created_by)
agent_ip_audit (id, agent_id, old_ip, new_ip, claimed_at, outcome)
metric_samples (ip_address FK, sample_time_utc, batch_id, cpu, mem, disk, net, gpu...)
process_snapshots (ip_address FK, snapshot_time_utc, kind: top|full, rows...)
alerts (id, ip_address FK, rule, severity, state, opened_at, closed_at, evidence)
recommendations (id, ip_address FK, rule, evidence, created_at)
```
Open design questions (E): wide rows vs normalized vs time-series batches; how 2 s samples map to 5 s batches; process payload and retention; partitioning/aggregation; `INET` serialization in JSON; idempotency unique constraints; history retention after archival.
Retention target (Baseline): detailed metrics 30 days.

## 8. API surface (candidates only, Open decision F)

Route names and schemas are **not** final. Groups:

| Group | Purpose | Caller |
|---|---|---|
| Admin auth | Verify Supabase session | Dashboard |
| Enrollment | Create/revoke tokens; exchange token for credential | Admin / Agent |
| Machines | List machines; machine detail by IP | Dashboard |
| Agent ingest | Heartbeat, config, metric batch, process batch | Agent |
| Queries | Latest metrics, bounded-window history, processes | Dashboard |
| Alerts and recommendations | List, acknowledge | Dashboard |

IPv6 path encoding, pagination, rate limits and versioning are Open (F).

## 9. Agent design

- OS-neutral collector interface; **Windows first**, Linux next (Proposed).
- Proposed intervals (configurable, not hard-coded until validated, decision G): CPU/RAM 2 s, GPU and slower metrics 5 s, batch send 5 s, heartbeat 15 s, top processes 5 s, full inventory 30 s.
- Primary IP selection (Proposed, decision B): one IPv4 from the default-route interface; skip loopback, link-local, VPN, virtual and container interfaces; IPv6 deferred.
- Partial collector failure never fabricates values; the field is marked unavailable.
- Privacy: no command-line arguments, environment variables or user content.
- Credential stored with OS protection (Windows DPAPI/service account; Linux restricted file or systemd credentials). Never logged.
- Packaging: Windows Service and systemd unit; Docker path with limits (container vs host metrics must not be conflated, Open H).
- Self-update: administrator-controlled initially (Open G).

## 10. Security architecture

- HTTPS for all agent and dashboard traffic; internal CA or provided certificate on-premise.
- Admins authenticate via Supabase Auth; the API verifies tokens and enforces roles.
- Enrollment tokens: one-time, expiring, stored as hashes. Agent credentials stored as hashes server-side.
- Revocation stops an agent immediately without deleting its machine row or history.
- Least privilege for Docker mounts, service accounts and file permissions.
- Secrets in environment/secret stores only; never in source, logs, frontend bundles or payloads.
- No shell execution from payloads; metric payloads are validated and treated as untrusted.
- Audit trail for enrollment, IP claims, revocation and admin actions.
- Review checklist: `.claude/skills/security-review`.

## 11. Deployment architecture (on-premise)

```
Server host (Docker Compose)                     Monitored hosts
┌───────────────────────────────┐   HTTPS 443   ┌───────────────────────┐
│ reverse proxy / TLS           │◀──────────────│ agent (service)       │
│  ├─ web  (Next.js)            │               │  SQLite queue file    │
│  ├─ api  (Express)            │               └───────────────────────┘
│  └─ Supabase (self-hosted)    │
│     postgres, auth, etc.      │
└───────────────────────────────┘
```
Hosting provider, Supabase environments, registry, CI/CD, backups: **Open (K)**. Proposed for development: local Supabase CLI + Docker; hosted cloud Supabase would require outbound internet.

## 12. Reliability and operations

- Idempotent ingest by `batch_id`; ack only after persistence.
- Bounded local queue, bounded backoff, documented overflow policy (Open G).
- Offline detection: machine marked offline after missed heartbeats (proposed 3 x 15 s).
- Clock skew and out-of-order batches handled by storing sample time and ingestion time separately (Proposed).
- Structured logging with request ids; no secrets in logs.
- Backups, monitoring of the platform itself, disaster recovery: Open (K).

## 13. Identity risks (kept visible)

| Risk | Handling (Proposed unless noted) |
|---|---|
| Private IP reuse across networks | Single network/org for release 1 (decision A); revisit for multi-site |
| DHCP/VPN/network change | New row on change; advise static or reserved IPs |
| Multiple interfaces | One primary IPv4 by default route (decision B) |
| Different device gets an old IP | Different agent claiming an active IP is rejected and flagged |
| IPv6 canonicalization/encoding | Deferred; Open (B, F) |

## 14. Decision register

| Item | Topic | Status | Needed by phase |
|---|---|---|---|
| Baseline 1-16 | Stack, IP key, read-only, SQLite, 30-day retention | Baseline | - |
| A | IP scope | Proposed: single org/network | 1 |
| B | Reported IP | Proposed: primary IPv4, default route | 1 |
| C | IP change lifecycle | Proposed: new row, audit, offline | 1 |
| D | Registration/ownership | Proposed: admin + enrollment tokens | 1 |
| E | Database design | Open | 1, 2, 6 |
| F | API contracts | Open | 2 |
| G | Agent behavior | Open (intervals proposed) | 2, 4 |
| H | Docker deployment | Open | 8 |
| I | Dashboard/realtime | Open (polling proposed) | 3 |
| J | Alerts/recommendations | Open | 7 |
| K | Hosting/operations | Open | 0, 8 |

## 15. Phase-to-architecture map

| Phase | Components built |
|---|---|
| 0 Foundation | Monorepo, shared tooling, CI, local Supabase, docs |
| 1 Identity/enrollment/auth | Admin auth, machine registry, enrollment, agent auth, IP audit, core tables |
| 2 Agent core + ingestion | Agent scheduler, CPU/RAM collectors, SQLite queue, IP selector, ingest API, heartbeat |
| 3 Dashboard live view | Overview, machine detail, polling, online/offline |
| 4 Extended metrics | Disk, network, GPU, system collectors and views |
| 5 Processes | Top and full process collection, process explorer |
| 6 History/retention | History queries, charts, downsampling, retention jobs |
| 7 Alerts/recommendations | Rules engine, alert and recommendation pages |
| 8 Packaging/on-prem deploy | Service installers, Linux collector, Docker, Compose, TLS, hardening |

## 16. Testing architecture

- Vitest for unit and integration tests; supertest for API; Playwright for dashboard e2e.
- Integration tests run against local Supabase.
- Phase gate: `pnpm -r typecheck && pnpm -r lint && pnpm -r test`, plus phase e2e; results recorded in `docs/test-reports/`.
- Regression: every phase re-runs all earlier phases' tests; a phase is complete only when all pass.
- Tests are named with story and test-case IDs from `docs/user-stories` and `docs/test-plans`.
