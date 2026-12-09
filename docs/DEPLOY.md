# Deploy

## Environments

| Env        | Database                            | Email                     | Cron                                   |
| ---------- | ----------------------------------- | ------------------------- | -------------------------------------- |
| Local      | Supabase project (dev)              | `EMAIL_TRANSPORT=console` | `npm run tick` / manual call (from M1) |
| Preview    | Separate Supabase project or branch | console                   | Manual tick endpoint                   |
| Production | Production Supabase project         | Resend                    | Vercel Cron, every minute              |

## Env vars

See `.env.example`. Set per environment in Vercel (`vercel env add`), pull locally with `vercel env pull .env`.
Secrets (`AUTH_SECRET`, `MASTER_KEY_*`, `RESEND_API_KEY`, `CRON_SECRET`, DB URLs) are server-only: never `NEXT_PUBLIC_`, never logged.

## OAuth redirect URLs

- Google: `https://<host>/api/auth/callback/google`
- Microsoft Entra ID: `https://<host>/api/auth/callback/microsoft-entra-id`
- Local: same paths on `http://localhost:3000`.

## Release steps

1. `npm run db:deploy` against the target database (migrations go before code).
2. Merge to `main`; Vercel builds and deploys.
3. Smoke test: `GET /api/health` returns `{"status":"ok"}`, then sign in.
