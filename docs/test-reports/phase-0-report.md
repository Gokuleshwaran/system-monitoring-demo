# Phase 0 test report: Foundation

**Date:** 2026-11-30
**Result:** 14 of 19 test cases passed. 4 not run (TC10, TC11, TC12, TC13 need a GitHub remote or Docker) and 1 pending (TC19, final sign-off). **Phase 0 is not complete.**
**Environment:** Windows 11, Node v24.21.0, pnpm 12.16.1, TypeScript 6.0.3, Vitest 5.1.2, git 2.56.1

## Gate commands (exact exit codes, final run)

| Command | Exit |
|---|---|
| `pnpm install --frozen-lockfile` | 0 |
| `pnpm -r build` | 0 |
| `pnpm -r typecheck` | 0 |
| `pnpm -r lint` | 0 |
| `pnpm -r test` | 0 |

Test totals: 19 tests passed across 7 packages (shared-types 1, api-contracts 1, validation 3, api 2, agent 2, web 2, phase-0 structural suite 8). 0 failed.

## Results per test case

| ID | Result | Evidence |
|---|---|---|
| P0-TC01 | Pass | `pnpm install --frozen-lockfile` exit 0 |
| P0-TC02 | Pass | `tests/phase-0/foundation.test.ts` (apps and packages exist; `apps/` contains exactly web, api, agent) |
| P0-TC03 | Pass | same suite (typecheck, lint, test, build scripts in all 6 packages) |
| P0-TC04 | Pass | same suite (every tsconfig extends `tsconfig.base.json`) |
| P0-TC05 | Pass | same suite (no react/next outside apps/web; no package depends on an app) |
| P0-TC06 | Pass | `pnpm -r build` exit 0 (tsc for packages/api/agent, `next build` for web) |
| P0-TC07 | Pass | typecheck, lint, test all exit 0 |
| P0-TC08 | Pass | With a temporary failing test: `pnpm gate` exit 1 (`AssertionError: expected 1 to be 2`). After removing it: exit 0. |
| P0-TC09 | Pass | Every package reports at least one passing test (counts above) |
| P0-TC10 | **Partial** | Repo: `github.com/Gokuleshwaran/system-monitoring`. The CI run for the push of commit `f71d86d` ("first commit") to `main` succeeded (reported by the team; run URL not recorded). Still to show: a run triggered by a pull request. |
| P0-TC11 | **Not run** | Needs a pull request with a deliberately failing test; CI must fail, then pass after the revert. |
| P0-TC12 | **Not run** | Docker daemon not running (`docker info` fails to connect to the engine). Supabase CLI 3.4.0 is installed and `supabase init` was run. |
| P0-TC13 | **Not run** | Needs TC12. Empty baseline migration `supabase/migrations/20261130000000_baseline.sql` exists but was never applied. |
| P0-TC14 | Pass | same suite (no supabase dependency, service-role key, or `@supabase/` import in apps/web or apps/agent) |
| P0-TC15 | Pass | same suite (all three `.env.example` files contain `NAME=` lines only) |
| P0-TC16 | Pass | same suite (`.gitignore` entries checked) |
| P0-TC17 | Pass | Unit tests plus a manual run: `api` and `agent` started with no env exit 1 and print `Invalid or missing configuration: <variable names>`. With a secret set and an invalid port, the secret appeared 0 times in output. |
| P0-TC18 | Pass | same suite (docs folders exist; README lists Phase 0) |
| P0-TC19 | Pending | Becomes Pass at sign-off |

## Deviations and decisions made during implementation

1. **TypeScript pinned to 6.x (6.0.3), not 7.x.** The latest version (7.0.2) crashed `typescript-eslint` ("does not support TS 7.0"). Revisit when typescript-eslint supports TS 7.1+.
2. **esbuild build script denied** (`allowBuilds: esbuild: false` in `pnpm-workspace.yaml`). pnpm refused to finish `pnpm install` with the script unapproved. `tsx` and Vitest still work without it. Denied rather than approved to avoid running a dependency install script.
3. **pnpm store location:** pnpm warned that the default store (C: drive) cannot be hard-linked into the project and used `D:\.pnpm-store`. This is outside the repository.
4. **Supabase `config.jsonc`:** the installed CLI (3.4.0) generates `supabase/config.jsonc`, not `config.toml`. The `supabase init` output suggested an experimental stack setting; it was not changed.
5. **Express 5** (`express@^5.3.0`) and **Next.js 16** were resolved by the package manager. Neither is a decision recorded in `OPEN_DECISIONS.md`; flagging for your review.
6. **No git commit was made.** The repository is initialized on branch `main` with all files untracked.

## To finish Phase 0

- Start Docker Desktop, then run `pnpm db:start` and `pnpm db:reset` (TC12, TC13).
- Open a pull request to confirm CI runs on PRs (TC10), then add a deliberately failing test and confirm CI fails, then revert (TC11).
- Review and sign off (TC19).
