---
name: monitoring-agent
description: Use when designing or implementing the Windows/Linux TypeScript monitoring agent, collectors, scheduling, queue, enrollment, or packaging.
---

# Monitoring agent skill

## Scope

Build one TypeScript agent codebase with platform adapters for Windows and Linux. It monitors authorized physical machines and VMs. Keep host collection separate from transport, queue, scheduling, security, and lifecycle code.

## Identity and enrollment

- The agent detects and reports its current IP address according to the interface-selection policy approved by the user.
- Machine identity is the reported IP address and is the database primary key. Do not generate or send a `machine_id`.
- A separate `agent_id` may identify an installation/credential for authentication and audit; it is not the machine identity.
- Current policy: if the IP changes, backend creates a new machine record; old IP history remains unchanged.
- Do not decide which interface/IP is primary until the user approves the policy.
- Do not trust an IP claim as authentication. Authenticate the agent independently and enforce enrollment authorization on the backend.
- Do not automatically reassign an agent or claim an existing IP without a defined authorization flow.

## Collectors

Target metrics:
- CPU utilization and topology.
- Memory totals/used/available.
- GPU metrics where hardware, drivers, and OS permit.
- Disk capacity and usage.
- Network interfaces and byte counters.
- System/OS/uptime information.
- Top CPU/RAM processes and full process inventory.

Use platform-specific collectors behind common interfaces. Treat unsupported values as unavailable/null with explicit capability metadata, never as zero. Handle permissions and partial failures gracefully.

## Proposed intervals (not immutable)

- CPU/RAM: 2 seconds.
- GPU/slower metrics: 5 seconds.
- Metric transmission batches: 5 seconds.
- Heartbeat: 15 seconds.
- Top processes: 5 seconds.
- Full process inventory: 30 seconds.

Make intervals configurable only after the configuration contract is agreed.

## Reliability

- Buffer unsent data in SQLite.
- Preserve sample timestamps during offline replay.
- Use bounded storage, exponential backoff with jitter, and an explicit overflow policy.
- Use unique batch IDs/sequence information for idempotent backend ingestion.
- Remove/acknowledge queue entries only after the backend confirms acceptance.
- Handle clock skew, counter resets, network changes, and out-of-order batches.

## Security and privacy

- HTTPS only.
- Protect credentials using OS credential facilities or Docker secrets.
- Never log secrets.
- Do not collect command-line arguments, environment variables, or user content by default.
- Read-only monitoring only; no process termination, shell command execution, file deletion, or remediation.

## Packaging

- Native Windows Service and Linux systemd service are target deployment paths.
- Docker agent path is intended primarily for Linux host monitoring with carefully scoped read-only mounts/namespaces/devices.
- Docker Desktop Linux containers do not automatically provide complete Windows host visibility; recommend native Windows service for Windows host monitoring.
- Distinguish host metrics from container metrics.
- Do not use privileged mode or broad host mounts without a reviewed necessity and explicit approval.

## Tests

Test collectors with platform mocks/fixtures, permission failures, missing GPU, multiple interfaces, IP change, offline queue, retry, duplicate batch, and graceful shutdown.
