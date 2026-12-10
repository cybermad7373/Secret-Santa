# Secret Santa — project guide for agents

## Source of truth

- Behavior: `docs/SPEC.md`. If code and spec disagree, the spec wins unless the user says otherwise; update the spec in the same change when behavior changes.
- Design: `docs/ARCHITECTURE.md`, `docs/DATA-MODEL.md`, `docs/API.md`. Plan: `docs/ROADMAP.md`.

## Non-negotiable rules

- The room admin must never be able to learn a giver→receiver pair or read a private message (except a message its receiver reported). Check this for every new endpoint, query, log line, email and export.
- Every mutating action checks role and room phase on the server through `policy.can`. Hiding a button is not a control.
- Emails never contain receiver names, message text or login tokens (other than the login emails themselves: magic link, sign-up confirmation, password reset).
- Never log receiver ids or reveal card text.
- Only repositories in `src/server/db` decrypt `_enc` columns.
- `src/domain` is pure: no I/O, no imports from `src/server` or `src/app`.
- Phase transitions go through `lifecycle` and are written to the audit log in the same transaction.

## Conventions

- TypeScript strict, Zod for all input parsing.
- Domain logic test-first (Vitest; fast-check for assignment).
- New API route ⇒ add it to the authz matrix test.
- Times stored in UTC; display in the room's time zone.
