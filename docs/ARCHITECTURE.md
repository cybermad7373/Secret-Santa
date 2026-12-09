# Architecture

Status: proposed. Decisions marked **(open)** are listed in [REVIEW.md §F](REVIEW.md#f-open-questions-need-a-decision).

## 1. Stack

| Concern       | Choice                                                                                    | Why                                                                                                             |
| ------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Framework     | Next.js (App Router) + TypeScript (strict)                                                | One deployable for UI and API; server components keep secrets off the client by default                         |
| Database      | Hosted PostgreSQL on Supabase (Postgres only, see DATABASE.md)                            | No local Docker; managed backups                                                                                |
| ORM           | Prisma 7 + `@prisma/adapter-pg` (Supavisor pooler)                                        | Typed schema and migrations                                                                                     |
| Auth          | Auth.js v5 — Microsoft Entra ID, Google, Email (magic link)                               | SSO first; magic link fallback with custom browser binding                                                      |
| Email         | Gmail API with OAuth (`gmail.send`) via a transactional outbox; SMTP and Resend supported | Free with no domain (about 500/day); a leaked token can only send, not read mail; switch with `EMAIL_TRANSPORT` |
| UI            | Tailwind CSS + shadcn/ui (Radix primitives)                                               | Accessible components, mobile-first                                                                             |
| Validation    | Zod                                                                                       | Shared schemas for forms and API                                                                                |
| Scheduling    | Cron tick (Vercel Cron, every minute) + lazy per-request check                            | No worker process needed; survives restarts                                                                     |
| Hosting       | Vercel **(open)**                                                                         | Native cron and preview deploys                                                                                 |
| Tests         | Vitest, fast-check (property tests), Playwright (mobile viewport)                         |                                                                                                                 |
| Errors / logs | Sentry + structured JSON logs (pino) with redaction                                       |                                                                                                                 |

## 2. Layers

```
app/ (routes, server components, client components)
   │  calls
   ▼
server/actions + app/api/* (thin: parse with Zod, read session, call service)
   │
   ▼
server/services/*  (use cases: joinRoom, runAssignment, placeGift, submitGuess …)
   │  every use case starts with:
   │    policy.can(actor, action, room)   ← role + phase check
   │    lifecycle.applyDueTransitions(room)
   ▼
domain/ (pure, no I/O — fully unit tested)
   ├─ lifecycle.ts     state machine, transition table, dueTransition(room, now)
   ├─ assignment.ts    feasibility, random/ring sampling, relink, splice
   ├─ policy.ts        can(actor, action, room) matrix
   ├─ scoring.ts
   └─ validation.ts    date ordering, limits
   ▼
server/crypto/  room keys, AES-GCM, blind index
server/db/      Prisma client, repositories (the only place that touches encrypted columns)
server/jobs/    tick handler, outbox sender, reminders
```

Rules:

- `domain/` imports nothing from `server/` or `app/`.
- Only repositories decrypt. Services receive decrypted values only through functions that already enforced policy (e.g. `getMyReceiver(participantId)`); there is no "get all assignments" function outside the reveal and assignment use cases.
- Client components never receive another participant's secret data; server components render it or API returns only the caller's slice.

## 3. Proposed folder layout

```
/
├─ docs/                    specs and decisions
├─ prisma/
│  ├─ schema.prisma
│  └─ migrations/
├─ src/
│  ├─ app/
│  │  ├─ (auth)/login/
│  │  ├─ (app)/rooms/                 my rooms
│  │  ├─ (app)/rooms/new/             create wizard
│  │  ├─ (app)/r/[code]/              participant views by phase
│  │  ├─ (app)/r/[code]/admin/        admin dashboard, participants, moderation, audit
│  │  ├─ join/[token]/                join link / QR landing
│  │  └─ api/
│  │     ├─ cron/tick/                cron entry (secret-protected)
│  │     └─ v1/...                    JSON API (see API.md)
│  ├─ domain/
│  ├─ server/
│  │  ├─ services/
│  │  ├─ db/
│  │  ├─ crypto/
│  │  ├─ auth/
│  │  ├─ email/  (templates + outbox)
│  │  └─ jobs/
│  ├─ components/
│  └─ lib/
├─ tests/
│  ├─ unit/        domain/*
│  ├─ integration/ services against a separate Supabase test database
│  ├─ authz/       generated endpoint × role × phase matrix
│  └─ e2e/         Playwright, full room lifecycle
└─ .github/workflows/
```

## 4. Scheduling design

No in-memory queue. Everything is derived from rows.

```
Vercel Cron (every 1 min) ──► POST /api/cron/tick  (Authorization: Bearer CRON_SECRET)
                                 │
                                 ├─ rooms WHERE next_deadline_at <= now AND status not terminal
                                 │     for each: BEGIN; SELECT … FOR UPDATE;
                                 │               t = dueTransition(room, now); apply t; audit; enqueue notifications;
                                 │               COMMIT
                                 ├─ scheduled_reminder WHERE fire_at <= now AND sent_at IS NULL
                                 │     → insert outbox rows, mark sent (same tx)
                                 └─ drain email_outbox (batch, retries, backoff)

Every room request ──► applyDueTransitions(room) before reading (same code path)
```

`room.next_deadline_at` is recomputed on every transition and date edit so the tick query hits an index.

Idempotency comes from the row lock plus status guard: a second worker that sees the room already moved does nothing.

## 5. Encryption design

```
MASTER_KEY (env, 32 bytes, base64)  ──wraps──►  room.wrapped_room_key (AES-256-GCM key per room)
room key ──encrypts──► assignment.receiver_enc, reveal_card.private_enc, wishlist.*_enc
room key ──HMAC──────► assignment.receiver_bidx   (lookup "who gives to me" without decrypting all)
```

- Ciphertext format: `v1:base64(iv):base64(ciphertext+tag)`; associated data = `room_id|table|column|row_id` so ciphertext cannot be moved between rows.
- Key rotation: master key versioned (`MASTER_KEY_V2`); room keys re-wrapped lazily.
- Shredding: set `wrapped_room_key = NULL` and delete ciphertext rows.
- Later: swap env master key for a cloud KMS without changing room-key code.

## 6. Auth details

- Auth.js with Prisma adapter, database sessions (revocable), 30-day rolling session, `SameSite=Lax`, `Secure`, `HttpOnly`.
- **Magic-link browser binding:** on "send link", set cookie `ml_nonce`; store hash with the verification token; on redemption, reject if the cookie is missing or different. Token TTL 10 min, single use (Auth.js default deletes on use).
- Microsoft: multi-tenant or single tenant per deployment **(open: multi-tenant question)**.
- Display name lives on Participant (per room), not User.

## 7. Authorization

`policy.can(actor, action, room)` is a table, not scattered `if`s:

```
action               roles allowed          phases allowed
viewMyReceiver       participant            ASSIGNED..ARCHIVED (active only)
editWishlist         participant            OPEN, LOCKED, ASSIGNED
placeGift            participant            GIFT_DROP
editRevealCard       participant (placed)   GIFT_DROP
markCollected        participant            COLLECTION, GUESSING
submitGuess          participant (has Santa) GUESSING
viewReveal           participant, admin     REVEALED, ARCHIVED
runAssignment        admin                  LOCKED
withdraw             admin                  ASSIGNED, GIFT_DROP, COLLECTION
hidePublicLine       admin                  REVEALED, ARCHIVED; GUESSING if admin not participating
…
```

A generated test iterates every API route × {anonymous, outsider, participant, withdrawn, admin, admin+participant} × every status and asserts the expected allow/deny.

## 8. Environments

| Env        | DB                       | Email                                 | Cron                                |
| ---------- | ------------------------ | ------------------------------------- | ----------------------------------- |
| Local      | Supabase dev project     | Resend test mode or console transport | `npm run tick` script / manual call |
| Preview    | Supabase preview project | Console transport                     | Disabled (manual tick endpoint)     |
| Production | Supabase production      | Gmail API (OAuth)                     | Vercel Cron, every minute           |

## 9. CI

GitHub Actions: install → typecheck → lint → unit + property tests → integration tests on a Supabase test database → Playwright on the preview deploy → Prisma migration check.
