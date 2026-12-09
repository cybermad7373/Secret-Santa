# Database (Supabase Postgres via Prisma)

Supabase is used **only as hosted PostgreSQL**. The app does not use supabase-js, Supabase Auth or RLS: authorization is enforced in the server through `policy.can` (see [ARCHITECTURE.md §7](ARCHITECTURE.md#7-authorization)), and secrets are encrypted per room (§5). The logical schema is in [DATA-MODEL.md](DATA-MODEL.md); `prisma/schema.prisma` and `prisma/migrations/` are the source of truth once they exist.

## Connections

- `DATABASE_URL`: Supavisor **transaction pooler** (port 6543). Used by the app at runtime through `@prisma/adapter-pg`.
- `DIRECT_URL`: **session pooler** (port 5432) or the direct connection. Used by the Prisma CLI for migrations (`prisma.config.ts`).

Both are in Supabase under Project Settings → Database → Connection string.

## Lock down the Data API

Because the app talks to Postgres directly, the auto-generated Supabase REST/GraphQL API is not needed and must not expose our tables. In the Supabase dashboard:

- Project Settings → Data API: disable the Data API, **or** remove `public` from exposed schemas.
- Never put the `anon` or `service_role` key in this app.

## Migrations

- Create: `npm run db:migrate -- --name <change>` (needs `DIRECT_URL`).
- Apply to a deployed database: `npm run db:deploy`.
- Things Prisma cannot express (partial indexes, e.g. `rooms(next_deadline_at) WHERE status NOT IN (...)`) go into the migration SQL by hand.

## Conventions

- snake_case table and column names via `@@map` / `@map`; camelCase in TypeScript.
- `uuid` primary keys; all timestamps `timestamptz` (UTC).
- Emails stored lowercased (`normalizeEmail`), so no `citext` extension is needed.
- Case-insensitive display-name uniqueness uses a stored `display_name_key` column.
