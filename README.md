# Secret Santa

Office Secret Santa web app where the organizer runs the event without ever seeing who gives to whom. Mobile-first, phase-driven: join → assign → drop gifts → collect → guess → reveal → archive.

## Status

M0 (foundation) in progress: Next.js app, Prisma schema and first migration, Auth.js login (Google, Microsoft, browser-bound magic link), health endpoint, CI.

## Documents

| Doc                                                        | What it covers                                                                |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [docs/SPEC.md](docs/SPEC.md)                               | Product behavior, the single source of truth                                  |
| [docs/REVIEW.md](docs/REVIEW.md)                           | Gaps found in the original spec, how v2 fixes them, open questions            |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)               | Stack, layers, scheduling, encryption, auth, authorization                    |
| [docs/DATA-MODEL.md](docs/DATA-MODEL.md)                   | Database schema                                                               |
| [docs/API.md](docs/API.md)                                 | Endpoint list with allowed phases                                             |
| [docs/ROADMAP.md](docs/ROADMAP.md)                         | Milestones M0–M5                                                              |
| [docs/DEPLOY.md](docs/DEPLOY.md)                           | Environments, release steps, Gmail email token: getting, installing, renewing |
| [docs/GMAIL-TOKEN-EXPIRED.md](docs/GMAIL-TOKEN-EXPIRED.md) | Runbook: sign-in emails stopped because the Gmail token expired               |

## Planned stack

Next.js (App Router, TypeScript) · PostgreSQL on Supabase · Prisma · Auth.js (Microsoft, Google, magic link) · Tailwind + shadcn/ui · Gmail API (OAuth), SMTP or Resend · Vitest, fast-check, Playwright · Vercel + Vercel Cron.

## Contributors

- Laued

## Prerequisites (for M0)

- Node.js 24 and npm 11
- A hosted Postgres database URL
- OAuth apps for Microsoft Entra ID and Google
- For sending email: a Gmail account authorized through OAuth (or SMTP credentials, or a Resend API key and a verified domain)

Setup:

```sh
npm install
cp .env.example .env      # fill in DATABASE_URL, DIRECT_URL, AUTH_SECRET
npm run db:deploy         # apply migrations
npm run dev               # sign-in links print in this terminal (EMAIL_TRANSPORT=console)
```

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
