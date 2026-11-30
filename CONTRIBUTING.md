# Contributing

Two-person team: one **frontend** owner (`apps/web`) and one **backend** owner (`apps/api`, `apps/agent`, `supabase/`). Project rules live in `CLAUDE.md`; unresolved design decisions live in `.claude/OPEN_DECISIONS.md`. Read both first.

## Setup

Prerequisites: Node 24, pnpm 12.16.1 (pinned in `package.json`), Docker Desktop (for local Supabase), git.

```
pnpm install
pnpm gate        # typecheck + lint + test across the workspace
pnpm -r build
```

Copy each `apps/*/.env.example` to `.env` and fill it in locally. Never commit `.env` files or secrets. Local database commands: `infrastructure/scripts/README.md`.

## Phases and tracks

Work follows the phases in `docs/README.md`. Per phase: stories -> test cases -> implementation -> tests pass -> sign-off -> next phase.
Every story is tagged with a track:

| Tag | Meaning | Owner |
|---|---|---|
| `[BE]` | API, agent, database | Backend |
| `[FE]` | Dashboard | Frontend |
| `[Contract]` | Shared types, API contracts, validation schemas | Both |
| `[Shared]` | Tooling, docs, anything not tied to one side | Both |

## Branches

- `main` is protected: changes arrive only through pull requests that pass CI.
- Backend: `phase-N/backend-<topic>`. Frontend: `phase-N/frontend-<topic>`. Contract: `phase-N/contract-<topic>`.
- Keep branches short-lived. Merge or rebase `main` into your branch before opening a PR.

## Contract first

Each phase starts with a small **contract PR** touching `packages/api-contracts` and/or `packages/shared-types`. Both people review it and it merges before either track builds on it. The frontend builds against mock data typed by the contracts, then switches to the real API once the backend track is merged. Contract changes after that need their own PR with both people reviewing.

## Ownership and review

| Area | Owner | Reviewer |
|---|---|---|
| `apps/api`, `apps/agent`, `supabase/migrations` | Backend | Frontend |
| `apps/web` | Frontend | Backend |
| `packages/*` | Both | The other person |
| `docs/`, `CLAUDE.md`, `.claude/OPEN_DECISIONS.md` | Whoever changes them | The other person |

Every PR needs one approval from the other person and a passing CI run.

## Decisions

Do not silently decide anything listed in `.claude/OPEN_DECISIONS.md`. Propose options in a PR or discussion, get both people's approval, then record the decision in that file and in `CLAUDE.md` in the same PR.

## Database

Schema changes only through `supabase/migrations/` (timestamped file names, one concern per migration). After pulling, run `pnpm db:reset` to re-apply migrations.

## Phase hand-off checklist

A phase is done only when all of these hold:

- [ ] Stories and test plan approved by both people (`docs/user-stories`, `docs/test-plans`)
- [ ] All phase tests pass and all earlier phases' tests still pass (`pnpm gate`, `pnpm -r build`)
- [ ] Test report written with exact results (`docs/test-reports/phase-N-report.md`)
- [ ] Hand-off note written from `docs/handoff/TEMPLATE.md`
- [ ] `docs/README.md` status updated; both people signed off
