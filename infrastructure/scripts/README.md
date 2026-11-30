# Local database (Supabase) commands

Requires Docker Desktop to be running. All commands run from the repository root.

| Action | Command |
|---|---|
| Start local Supabase | `pnpm db:start` |
| Stop local Supabase | `pnpm db:stop` |
| Reset (re-apply all migrations and seed) | `pnpm db:reset` |
| Show status and local URLs/keys | `pnpm db:status` |

Local keys printed by `db:status` are for development only. Never put the service-role key in
`apps/web` or `apps/agent`; only `apps/api` may use it, via environment variables.
