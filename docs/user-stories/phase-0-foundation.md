# Phase 0: Foundation

**Goal:** a wired, empty monorepo where every later phase can be built and tested with one command.
**Status:** Stories approved; implementation in progress (see test report)
**Open decisions needed:** workspace package layout confirmation (CLAUDE.md section 11), CI provider (GitHub Actions assumed from CLAUDE.md).

## Stories

### P0-US01: Repository and workspace

**Track:** [Shared]

As a **Developer**, I want a pnpm workspace with `apps/web`, `apps/api`, `apps/agent` and `packages/shared-types`, `validation`, `api-contracts`, so that code is organized per the agreed architecture.

Acceptance criteria:
- `pnpm install` succeeds from a clean clone.
- Every workspace package has `typecheck`, `lint`, `test` and `build` scripts.
- A shared `tsconfig.base.json` is extended by every package.
- No separate React app exists beside Next.js.

### P0-US02: One-command quality gate

**Track:** [Shared]

As a **Developer**, I want one command that typechecks, lints and tests every package, so that I can verify a phase quickly.

Acceptance criteria:
- `pnpm -r typecheck && pnpm -r lint && pnpm -r test` exits 0 on a clean tree and non-zero when a test fails.
- Each package contains at least one smoke test.

### P0-US03: Continuous integration

**Track:** [Shared]

As a **Developer**, I want CI to run the quality gate on every pull request, so that broken code is caught before merge.

Acceptance criteria:
- A GitHub Actions workflow runs install, typecheck, lint, test and build.
- A deliberately failing test makes the workflow fail (verified once, then reverted).

### P0-US04: Local database environment

**Track:** [Shared]

As a **Developer**, I want a local Supabase instance started with one command, so that I can run migrations and integration tests without cloud resources.

Acceptance criteria:
- `supabase/migrations/` exists and an empty baseline migration applies cleanly.
- Documented start/stop/reset commands.
- No service-role key appears in any frontend or agent package.

### P0-US05: Secrets and configuration hygiene

**Track:** [Shared]

As a **Developer**, I want environment configuration separated from code, so that secrets never reach source control or logs.

Acceptance criteria:
- `.env.example` per app lists variable names only, with no values that are secrets.
- `.gitignore` excludes `.env*` (except examples), SQLite files and build output.
- A config loader validates required variables at startup and fails fast with a clear message.

### P0-US06: Documentation scaffold

**Track:** [Shared]

As a **Developer**, I want phase docs, test plans and reports in a fixed structure, so that sign-off evidence is traceable.

Acceptance criteria:
- `docs/` layout matches `docs/README.md`.
- Phase status table is kept current at each phase change.

## Out of scope
Any feature code, database tables, agent collectors, or UI pages.
