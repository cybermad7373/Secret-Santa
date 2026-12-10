# Roadmap

Each milestone ends with a demoable, deployed slice. Domain logic is written test-first.

## M0 — Foundation

- Next.js + TypeScript strict, Tailwind, shadcn/ui, ESLint, Prettier, Vitest, Playwright
- Prisma + Supabase Postgres, first migration (User, Room, Participant, RoomAdmin, AuditLog)
- Auth.js: Google + Microsoft + magic link (with browser binding)
- Logger with redaction, Sentry, `/api/health`
- CI pipeline, Vercel project, preview deploys with a separate Supabase project
- **Done when:** a user can log in on a phone in the preview deploy.

## M1 — Rooms and joining (DRAFT → OPEN → LOCKED)

- `domain/lifecycle.ts` with full transition table + tests
- `domain/policy.ts` + authz matrix test harness
- Create-room wizard, validation, room code / join link / QR
- Join by link, QR, code; display names; leave / remove
- Lock / reopen; admin dashboard counts; audit log view
- Cron tick + lazy transitions (auto-lock at join deadline)
- Email outbox + templates (locked, below minimum)
- **Done when:** 5 people join from phones and the room auto-locks at the deadline.
- **Status (2026-12-10):** done — lifecycle table, policy matrix, create/edit draft, publish, share (link, QR, code, share sheet, WhatsApp/email/SMS, poster), join by link/QR/code, display names, leave/remove, My rooms. Not yet — lock/reopen, dashboard counts beyond joined, audit log view, cron tick/auto-lock, email outbox.

## Host-driven flow (2026-12-10)

Replaced the deadline-driven timeline with host buttons: Open → Freeze → Draw names → Reveal → Close, each one-way and confirmed, plus Cancel. Dropped the dates, time zone, expected count, email-domain limit, ring mode, scoring and archive settings, and the gift-drop, collection and guessing phases. Built the encrypted draw (room keys, AES-GCM, blind index), "I've seen my match", "I've placed the gift", the two-field reveal card (public description, private message, unlocked after the gift is placed), per-person seen/placed status for the host, and the reveal. See SPEC §3–4. Migration `0003_host_driven_flow`; two-field cards and gift placement in `20261210044904_gift_placed_and_card_fields`.

Still open from the milestones below: emails for phase changes, exclusions, withdrawal/late joiners, audit log view, account export/deletion.

## M2 — Assignment (LOCKED → ASSIGNED)

- `domain/assignment.ts`: feasibility (Hopcroft–Karp), uniform sampling, fallback, ring mode — property tests
- Room keys, encryption, blind index
- Exclusions editor + import from previous room
- My match screen, acknowledgement, assigned email
- Withdraw with re-link and swap repair; add late participant; match-changed notices
- Auto-assign at drop start
- **Done when:** admin cannot find any pair through UI, API or a DB dump (verified by test).

## M3 — Gift drop and collection

- Gift tag print view with pickup code + QR
- Gift placed, reveal card editors, content filter
- Reminders (T-24 h, T-2 h, manual)
- Collection: scan / code / button; missing-gift flow and nudges; offline-handling flags
- **Done when:** a full drop + pickup works in a test room.

## M4 — Guessing, reveal, archive

- Guessing (threshold rule, 3 attempts, scoring)
- Reveal dashboard, private message, thanks, leaderboard
- Moderation (hide, moderation hold) and reports
- Archive (both modes), crypto-shredding, export, cancel
- **Done when:** an end-to-end Playwright test runs a 6-person room from DRAFT to ARCHIVED.

## M5 — Hardening and launch

- Rate limits, idempotency keys, security headers, CSP
- Account export / deletion
- Accessibility audit (WCAG 2.2 AA), PWA manifest
- Load test with a 200-person room
- Security review against the threat model (SPEC §9)
- Pilot with one real team

## Backlog (post-launch)

- Anonymous Santa ↔ receiver question channel (moderated)
- Multiple languages
- Slack / Teams notifications
- KMS-backed master key
- Recurring yearly rooms with automatic "last year's pairs" exclusions
