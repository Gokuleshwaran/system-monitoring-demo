# Phase 0 test cases: Foundation

**Status:** Drafted (awaiting approval)
**Stories:** `../user-stories/phase-0-foundation.md`
**Phase passes when:** every test case below passes, results are recorded in `../test-reports/phase-0-report.md` with exact command output.

Notes:
- "Automated" cases run in the quality gate or CI. "Manual" cases are run once and the evidence is pasted into the report.
- No Phase 0 test touches feature behavior; later phases re-run all of these as regression.

| ID | Story | Type | Given / When / Then |
|---|---|---|---|
| P0-TC01 | P0-US01 | Automated | Given a clean clone, when `pnpm install` runs, then it exits 0 with no unresolved workspace packages. |
| P0-TC02 | P0-US01 | Automated | Given the workspace, when a script lists packages, then `apps/web`, `apps/api`, `apps/agent`, `packages/shared-types`, `packages/validation`, `packages/api-contracts` all exist. |
| P0-TC03 | P0-US01 | Automated | Given each package, when its `package.json` is inspected, then `typecheck`, `lint`, `test` and `build` scripts are defined. |
| P0-TC04 | P0-US01 | Automated | Given each package `tsconfig.json`, when inspected, then it extends `tsconfig.base.json`. |
| P0-TC05 | P0-US01 | Automated | Given the repo, when dependencies are scanned, then no second React application exists beside Next.js, and no package under `packages/` depends on anything under `apps/`. |
| P0-TC06 | P0-US01 | Automated | Given each app, when `pnpm -r build` runs, then every package builds with exit 0. |
| P0-TC07 | P0-US02 | Automated | Given a clean tree, when `pnpm -r typecheck && pnpm -r lint && pnpm -r test` runs, then it exits 0. |
| P0-TC08 | P0-US02 | Manual | Given a temporarily failing test, when the gate runs, then it exits non-zero; the test is then reverted and the gate passes again. |
| P0-TC09 | P0-US02 | Automated | Given each package, when `pnpm -r test` runs, then each package reports at least one passing test. |
| P0-TC10 | P0-US03 | Manual | Given a pull request, when CI runs, then the workflow executes install, typecheck, lint, test and build and shows success. |
| P0-TC11 | P0-US03 | Manual | Given a PR with a deliberately failing test, when CI runs, then the workflow fails; the change is then reverted. |
| P0-TC12 | P0-US04 | Manual | Given Docker is running, when the documented start command runs, then a local Supabase instance starts and is reachable. |
| P0-TC13 | P0-US04 | Manual | Given the local instance, when the empty baseline migration is applied and then reset, then both succeed with no errors. |
| P0-TC14 | P0-US04 | Automated | Given `apps/web` and `apps/agent`, when their sources and bundles are scanned, then no Supabase service-role key reference or Supabase client import exists. |
| P0-TC15 | P0-US05 | Automated | Given each `.env.example`, when scanned, then it lists variable names only and contains no secret values. |
| P0-TC16 | P0-US05 | Automated | Given `.gitignore`, when checked, then `.env*` (except examples), SQLite files, and build output are ignored. |
| P0-TC17 | P0-US05 | Automated | Given a required variable is missing, when an app starts, then the config loader exits with a clear message naming the variable and does not print any secret value. |
| P0-TC18 | P0-US06 | Automated | Given `docs/`, when checked, then `user-stories/`, `test-plans/`, `test-reports/` and `architecture/` exist and `docs/README.md` lists Phase 0. |
| P0-TC19 | P0-US06 | Manual | Given Phase 0 sign-off, when `docs/README.md` is reviewed, then the Phase 0 status reads Signed off. |

## Coverage check

| Story | Test cases |
|---|---|
| P0-US01 | TC01-TC06 |
| P0-US02 | TC07-TC09 |
| P0-US03 | TC10-TC11 |
| P0-US04 | TC12-TC14 |
| P0-US05 | TC15-TC17 |
| P0-US06 | TC18-TC19 |
