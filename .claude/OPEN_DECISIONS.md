# Open architecture and product decisions

This file deliberately separates finalized decisions from items still requiring discussion. Claude must not silently finalize the open items.

## Finalized baseline

1. Product: centralized dashboard for monitoring authorized physical machines and VMs.
2. OS scope: Windows and Linux.
3. Frontend: Next.js + React + TypeScript.
4. Backend: Node.js + Express + TypeScript.
5. Database: Supabase PostgreSQL.
6. Agent: common TypeScript codebase with platform-specific Windows/Linux collection.
7. Deployment direction: native and Docker options.
8. Agent sends outbound HTTPS data to Express; no direct agent-to-Supabase access.
9. Local offline queue: SQLite.
10. Monitoring includes CPU, RAM, GPU where supported, disk, network, system details, top processes and full process inventory.
11. Detailed metrics retention target: 30 days.
12. Rule-based analysis first; AI may be considered later.
13. First release is read-only.
14. **IP address is the actual machine primary key. No separate machine_id is to be introduced.**
15. When a new IP is reported, current policy is to create a new machine record; preserve the old record and its historical data. Do not silently change the old primary key or migrate history.
16. A separate agent_id may exist for agent installation authentication/lifecycle, but it is not machine identity.

## Open decisions — must discuss and approve

### A. IP identity scope and collision handling
- Is the deployment single-network/single-tenant, or can multiple organizations/sites have overlapping private IP ranges?
- If multiple networks are supported, what approved scope makes an IP unique (for example, organization/site/network plus IP)? This changes the actual primary-key design and is not decided.
- Is a globally unique IP-only primary key acceptable despite private IP reuse?
- What should happen if an IP is already registered by another active agent?

### B. Which IP does the agent report?
- Report only one selected primary IP, or all interface addresses?
- How is the primary interface selected (default route, configured interface, administrator selection, or another rule)?
- How should loopback, link-local, VPN, virtual, container, and transient interfaces be handled?
- IPv4 only initially, or IPv4 and IPv6?
- Canonicalization and URL encoding rules for IPv6.

### C. Agent lifecycle when IP changes
- Does the same agent installation keep its agent_id and become associated with the new IP record?
- Should the old machine record become offline, archived, or remain indefinitely?
- How are agent reassignment and IP reuse audited?
- What happens after agent reinstall, OS reimage, credential loss, or machine replacement?
- Can more than one agent installation be associated with one IP record?
- Define enrollment approval, expiry, rotation, revocation, and recovery.

### D. Machine registration and ownership
- Is machine registration manual, enrollment-token based, administrator approved, or automatic after a valid enrollment?
- How are machines assigned to users, teams, organizations, sites, or projects?
- Is multi-tenancy required in the first release?
- Can a dashboard user view machines belonging to another user/team?

### E. Database design
- Final tables, columns, constraints, indexes, foreign keys and delete behavior.
- Whether metrics are stored as wide rows, normalized metric records, or time-series batches.
- How 2-second samples are represented when transport batches are sent every 5 seconds.
- Process snapshot schema, top-process payload, full-process payload and retention.
- Partitioning/aggregation strategy and 30-day cleanup.
- Whether `INET` is used for IP columns and how it is serialized in API payloads.
- Idempotency key design and unique constraints.
- Whether historical rows must remain after machine archival/deletion.

### F. API contracts
- Final endpoint paths, methods, request/response schemas and error model.
- Agent enrollment and authentication headers.
- Metric batch schema, sample timestamps, sequence numbers, batch IDs and acknowledgements.
- Heartbeat/configuration polling endpoint.
- IP address path encoding strategy, especially IPv6.
- Pagination, filtering, rate limits and API versioning.

### G. Agent collection behavior
- Confirm or adjust proposed intervals: CPU/RAM 2s; GPU/slower metrics 5s; send batch 5s; heartbeat 15s; top processes 5s; full inventory 30s.
- Configurable intervals and server-side configuration update mechanism.
- Windows collector implementation and service wrapper.
- Linux collector implementation and systemd packaging.
- GPU support matrix and vendor-specific implementation.
- Network throughput calculation, interface selection and counter reset handling.
- Offline queue size, retention, overflow policy and retry limits.
- Agent self-update policy (initially administrator-controlled was proposed).

### H. Docker deployment
- Which hosts are supported for Docker-based agent deployment?
- Linux host namespace/mount/device requirements and least-privilege policy.
- Windows host monitoring limitation with Linux containers in Docker Desktop.
- Whether Windows containers are in scope or native Windows Service is the supported route.
- Container metrics versus host metrics must not be conflated.

### I. Dashboard and realtime behavior
- Final page layout, navigation and machine selector behavior.
- Whether IP alone is an adequate label for users; hostname and site metadata may be displayed.
- Refresh/polling interval.
- Polling versus SSE/WebSocket/Supabase Realtime.
- Historical chart time ranges and downsampling.
- Alert acknowledgement, mute, escalation and notification channels.

### J. Analysis and recommendations
- Thresholds, duration windows, severity levels and hysteresis.
- Alert deduplication and cooldown.
- Recommendation rules and evidence shown to users.
- AI integration scope, provider, privacy and cost (deferred; not approved).
- No automatic remediation in the initial read-only release.

### K. Hosting, operations and delivery
- Production hosting provider for Next.js and Express.
- Supabase project environments and secret management.
- Docker image registry and deployment model.
- CI/CD environments, approvals, rollback and migrations.
- Logging, monitoring, backup and disaster recovery.
- Testing strategy and performance/load targets.

## Instruction to Claude

When the user asks to finalize any item:
1. Explain options and implications.
2. Ask for explicit approval if the choice materially changes architecture, security, schema, or cost.
3. After approval, update this file and all affected project instructions.
4. Do not infer approval from a request to explain or compare options.
