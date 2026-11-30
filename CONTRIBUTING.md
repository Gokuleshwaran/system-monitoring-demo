# Contributing

Two-person team. Work is split **by phase**: one person owns a whole phase end to end (database, API, agent and dashboard as needed), and the other reviews it. Project rules live in `CLAUDE.md`; unresolved design decisions live in `.claude/OPEN_DECISIONS.md`. Read both first.

## Team

| Person | GitHub |
|---|---|
| Gokuleshwaran | [@Gokuleshwaran](https://github.com/Gokuleshwaran) |
| Pragatheesh | [@pragatheeshjp](https://github.com/pragatheeshjp) |

Who owns which phase is recorded in the **Owner** column of `docs/README.md`.

## Setup

Prerequisites: Node 24, pnpm 12.16.1 (pinned in `package.json`), Docker Desktop (for local Supabase), git.

```
pnpm install
pnpm gate        # typecheck + lint + test across the workspace
pnpm -r build
```

Copy each `apps/*/.env.example` to `.env` and fill it in locally. Never commit `.env` files or secrets. Local database commands: `infrastructure/scripts/README.md`.

## Phase ownership

Work follows the phases in `docs/README.md`. Per phase: stories -> test cases -> implementation -> tests pass -> sign-off -> next phase.

- **Owner:** assigned at the start of each phase by agreement between the two of you and written in `docs/README.md`. The owner writes the stories and test cases, implements, runs the tests, and writes the test report and hand-off note.
- **Reviewer:** the other person. Approves the stories and test cases, reviews every PR, and co-signs the phase.
- **Sequential by default:** the next phase starts after the previous phase is signed off and its hand-off note exists. Overlap is allowed only if both agree and the shared interfaces it depends on (API contracts, database schema) have already been approved.

## Branches and pull requests

- `main` is protected: changes arrive only through pull requests that pass CI.
- Branch name: `phase-N/<topic>`, for example `phase-1/enrollment`.
- Keep branches short-lived. Merge or rebase `main` into your branch before opening a PR.
- Every PR needs one approval from the other person (enforced by `.github/CODEOWNERS`) and a passing CI run.
- Changes to shared interfaces (`packages/api-contracts`, `packages/shared-types`, `packages/validation`, database migrations) should be called out in the PR description so the reviewer looks at them closely.

## Decisions

Do not silently decide anything listed in `.claude/OPEN_DECISIONS.md`. Propose options in a PR or discussion, get both people's approval, then record the decision in that file and in `CLAUDE.md` in the same PR.

## Database

Schema changes only through `supabase/migrations/` (timestamped file names, one concern per migration). After pulling, run `pnpm db:reset` to re-apply migrations.

## Phase hand-off checklist

A phase is done only when all of these hold:

- [ ] Stories and test plan approved by owner and reviewer (`docs/user-stories`, `docs/test-plans`)
- [ ] All phase tests pass and all earlier phases' tests still pass (`pnpm gate`, `pnpm -r build`)
- [ ] Test report written with exact results (`docs/test-reports/phase-N-report.md`)
- [ ] Hand-off note written from `docs/handoff/TEMPLATE.md`
- [ ] `docs/README.md` status updated; owner and reviewer have both signed off
