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

| # | Phase | Stories | Test plan | Status |
|---|---|---|---|---|
| 0 | Foundation | [phase-0](user-stories/phase-0-foundation.md) | [phase-0](test-plans/phase-0-test-cases.md) · [report](test-reports/phase-0-report.md) | In progress (14/19 pass; TC10-13 need GitHub/Docker; TC19 sign-off) |
| 1 | Identity, enrollment, auth | [phase-1](user-stories/phase-1-identity-enrollment.md) | - | Stories drafted |
| 2 | Agent core + ingestion | - | - | Not started |
| 3 | Dashboard live view | - | - | Not started |
| 4 | Extended metrics (disk, network, GPU, system) | - | - | Not started |
| 5 | Processes | - | - | Not started |
| 6 | History and retention | - | - | Not started |
| 7 | Alerts and recommendations | - | - | Not started |
| 8 | Packaging and on-prem deployment | - | - | Not started |

## Conventions

- Story ID: `P<phase>-US<nn>` (for example `P1-US03`).
- Test case ID: `P<phase>-TC<nn>`, each linked to one or more story IDs.
- Roles: **Admin** (dashboard user), **Developer** (builds the system), **Agent** (monitoring agent on a machine).
- Decisions marked "Proposed" are recommendations awaiting explicit approval; they are not final.
