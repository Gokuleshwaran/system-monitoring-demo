# Project documentation

Delivery is split into gated phases. For each phase: user stories -> test cases -> implementation -> passing tests (including all earlier phases) -> sign-off -> next phase.

Baseline and constraints: `../CLAUDE.md`. Unresolved decisions: `../.claude/OPEN_DECISIONS.md`.

## Layout

| Folder | Content |
|---|---|
| `architecture/` | [ARCHITECTURE.md](architecture/ARCHITECTURE.md): components, flows, data, security, deployment |
| `user-stories/` | One file per phase, stories with IDs and acceptance criteria |
| `test-plans/` | Test cases per phase, each mapped to story IDs |
| `test-reports/` | Exact results recorded at sign-off |
| `handoff/` | Per-phase hand-off notes (template in `handoff/TEMPLATE.md`) |

## Phase status

Status values: Not started, Stories drafted, Stories approved, Tests approved, In progress, Tests passing, Signed off.

| # | Phase | Owner | Stories | Test plan | Status |
|---|---|---|---|---|---|
| 0 | Foundation | Gokuleshwaran | [phase-0](user-stories/phase-0-foundation.md) | [phase-0](test-plans/phase-0-test-cases.md) · [report](test-reports/phase-0-report.md) | In progress (14/19 pass, TC10 partial; TC11 needs a PR; TC12-13 Docker deferred; TC19 sign-off) |
| 1 | Identity, enrollment, auth | Gokuleshwaran | [phase-1](user-stories/phase-1-identity-enrollment.md) | [phase-1](test-plans/phase-1-test-cases.md) | Stories, tests and decisions A-F approved; ready to implement; blocked on Docker for DB tests |
| 2 | Agent core + ingestion | To be agreed | - | - | Not started |
| 3 | Dashboard live view | To be agreed | - | - | Not started |
| 4 | Extended metrics (disk, network, GPU, system) | To be agreed | - | - | Not started |
| 5 | Processes | To be agreed | - | - | Not started |
| 6 | History and retention | To be agreed | - | - | Not started |
| 7 | Alerts and recommendations | To be agreed | - | - | Not started |
| 8 | Packaging and on-prem deployment | To be agreed | - | - | Not started |

## Conventions

- Story ID: `P<phase>-US<nn>` (for example `P1-US03`).
- Test case ID: `P<phase>-TC<nn>`, each linked to one or more story IDs.
- Phase owner: the person who owns a phase end to end; the other person is the reviewer and co-signs it (see `../CONTRIBUTING.md`). Owners are set per phase by agreement.
- Roles: **Admin** (dashboard user), **Developer** (builds the system), **Agent** (monitoring agent on a machine).
- Decisions marked "Proposed" are recommendations awaiting explicit approval; they are not final.
