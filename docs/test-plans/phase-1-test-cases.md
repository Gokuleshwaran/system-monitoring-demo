# Phase 1 test cases: Identity, enrollment and authentication

**Status:** Approved 2026-11-30 (DB cases run on local Supabase; needs Docker running)
**Owner:** Gokuleshwaran  **Reviewer:** pragatheeshjp
**Stories:** `../user-stories/phase-1-identity-enrollment.md`
**Phase passes when:** every case passes (including all Phase 0 tests as regression) and results are recorded in `../test-reports/phase-1-report.md` with exact output.

Notes:
- Cases describe behavior, not routes. Endpoint paths and schemas are decision F and are fixed only when approved.
- **DB** = needs a real PostgreSQL (constraints, `INET`, foreign keys). Local Supabase needs Docker, which is deferred; see the open question at the end.
- Wherever the story says "rejected", the test also checks that **nothing was written** to the database.
- Decisions A-D (approved) are assumed here.

| ID | Story | Type | Given / When / Then |
|---|---|---|---|
| P1-TC01 | US01 | API | Given no credentials, when a dashboard endpoint is called, then the response is 401. |
| P1-TC02 | US01 | API | Given a valid Supabase Auth token, when a dashboard endpoint is called, then access is granted. |
| P1-TC03 | US01 | API | Given an expired, tampered or wrong-issuer token, when a dashboard endpoint is called, then 401. |
| P1-TC04 | US01 | Static | Given `apps/web` and `apps/agent`, when scanned, then no service-role key or Supabase client appears (regression of P0-TC14). |
| P1-TC05 | US02 | DB | Given the migrated schema, when `machines` is inspected, then `ip_address` is type `INET` and the primary key, and there is no `machine_id` column anywhere. |
| P1-TC06 | US02 | DB | Given machine-scoped tables, when their foreign keys are inspected, then each references `machines.ip_address`. |
| P1-TC07 | US02 | API+DB | Given an invalid IP string (e.g. `999.1.1.1`, `abc`, empty), when registered, then the API rejects it and the DB stores nothing. |
| P1-TC08 | US02 | DB | Given a machine row, when hostname/OS are updated, then the primary key is unchanged (hostname is metadata only). |
| P1-TC09 | US03 | API+DB | Given an admin, when a token is created, then the plaintext is returned once and only a hash is stored (plaintext not found in any column). |
| P1-TC10 | US03 | API+DB | Given a created token, when its record is read, then it has an expiry time and unused/unrevoked state. |
| P1-TC11 | US03 | API | Given a non-admin or unauthenticated caller, when creating a token, then 401/403 and nothing is stored. |
| P1-TC12 | US03 | Unit | Given token creation and failures, when logs are captured, then no token or credential value appears in any log line. |
| P1-TC13 | US04 | API+DB | Given a valid unexpired unused token, when an agent enrolls, then it receives an `agent_id` and credential and the token is marked used. |
| P1-TC14 | US04 | API+DB | Given a used token, when reused, then rejected and no new agent is created. |
| P1-TC15 | US04 | API+DB | Given an expired token, when used, then rejected and nothing is created. |
| P1-TC16 | US04 | API+DB | Given a revoked token, when used, then rejected and nothing is created. |
| P1-TC17 | US04 | API | Given a malformed or unknown token, when used, then rejected with the same generic error as other failures (no hint which part was wrong). |
| P1-TC18 | US04 | DB | Given an enrolled agent, when the agents table is read, then only a credential hash is stored, never the plaintext. |
| P1-TC19 | US04 | API | Given two simultaneous enrollments with the same token, when both run, then exactly one succeeds. |
| P1-TC20 | US05 | API+DB | Given an enrolled agent and an unknown valid IPv4, when it claims the IP, then a machine row is created and linked to the agent. |
| P1-TC21 | US05 | API+DB | Given the same agent re-claims the same IP, when repeated, then no duplicate row and no error. |
| P1-TC22 | US05 | API | Given loopback (`127.0.0.1`), link-local (`169.254.x.x`), IPv6 or unspecified (`0.0.0.0`) addresses, when claimed, then rejected and nothing stored. |
| P1-TC23 | US05 | API | Given no valid agent credential, when an IP is claimed, then 401. |
| P1-TC24 | US06 | API+DB | Given agent A on IP 1, when A claims a new IP 2, then a new machine row for IP 2 exists and the IP 1 row is unchanged. |
| P1-TC25 | US06 | DB | Given the IP change, when audit rows are read, then one row records agent_id, old IP, new IP and timestamp. |
| P1-TC26 | US06 | DB | Given the IP change, when the old row is inspected, then its primary key and any related history rows are untouched and it is not deleted. |
| P1-TC27 | US07 | API+DB | Given agent A actively holds IP 1, when a different agent B claims IP 1, then rejected, nothing is written to machines, and a flagged review record is created. |
| P1-TC28 | US07 | API | Given an unauthenticated caller, when claiming any IP, then 401 and no review record is created. |
| P1-TC29 | US08 | API+DB | Given an admin revokes an agent, when that agent calls any agent endpoint, then 401. |
| P1-TC30 | US08 | DB | Given the revocation, when data is inspected, then the machine row and history remain and an audit row records the revocation. |
| P1-TC31 | US08 | API | Given a non-admin, when revoking an agent, then 401/403 and the agent still works. |

## Coverage check

| Story | Test cases |
|---|---|
| P1-US01 | TC01-TC04 |
| P1-US02 | TC05-TC08 |
| P1-US03 | TC09-TC12 |
| P1-US04 | TC13-TC19 |
| P1-US05 | TC20-TC23 |
| P1-US06 | TC24-TC26 |
| P1-US07 | TC27-TC28 |
| P1-US08 | TC29-TC31 |

## DB test approach (decided)

About 20 cases need a real PostgreSQL. They run against local Supabase (Docker). Docker Desktop must be running; this also completes Phase 0 TC12 and TC13.
