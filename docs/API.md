# API

JSON over HTTPS under `/api/v1`. Session cookie auth (Auth.js). Mutations accept `Idempotency-Key`. Every handler: parse (Zod) → session → `policy.can` → service. Errors use `{ error: { code, message } }` with codes like `NOT_ALLOWED_IN_PHASE`, `FORBIDDEN`, `CONFLICT`, `VALIDATION`, `RATE_LIMITED`.

Server components may call services directly instead of these routes; both paths go through the same policy.

"Phase" lists where the call is allowed; anything else returns `409 NOT_ALLOWED_IN_PHASE`.

Today these are Next.js server actions (`src/app/rooms/actions.ts`) rather than REST routes; the table lists the use cases and their phases.

## Rooms (host)

| Use case           | Phase           | Purpose                                             |
| ------------------ | --------------- | --------------------------------------------------- |
| Create room        | —               | New DRAFT                                           |
| Edit details       | DRAFT…ASSIGNED  | Name, note, budget, place (taking part: DRAFT only) |
| Step `publish`     | DRAFT           | → OPEN                                              |
| Step `freeze`      | OPEN            | → LOCKED; needs ≥ 3 active                          |
| Step `draw`        | LOCKED          | Draw names → ASSIGNED; returns nothing about pairs  |
| Step `reveal`      | ASSIGNED        | → REVEALED                                          |
| Step `close`       | REVEALED        | → ARCHIVED; read-only                               |
| Step `cancel`      | before REVEALED | → CANCELLED (body `confirmName`); shreds secrets    |
| Remove participant | OPEN            | Names only in the roster                            |

Host-facing reads are counts (joined, seen match, gifts placed, cards written) plus each participant's seen-match and gift-placed status. Hosts never get pairs, card text, or who wrote a card.

## Join and own secrets (participant)

| Use case             | Phase              | Purpose                                                           |
| -------------------- | ------------------ | ----------------------------------------------------------------- |
| Join by link / QR    | OPEN               | Body `displayName`                                                |
| Join by code         | OPEN               | Body `code` (rate limited)                                        |
| Leave                | OPEN               | Seat becomes LEFT; may rejoin while OPEN                          |
| View my match        | ASSIGNED…ARCHIVED  | Own receiver                                                      |
| "I've seen my match" | ASSIGNED           | Idempotent                                                        |
| "I've placed the gift" | ASSIGNED         | Idempotent; unlocks the card                                      |
| Save card            | ASSIGNED           | Own card: `description` (≤ 300, public at reveal) + `message` (≤ 1000, private); refused until the gift is placed |
| View reveal          | REVEALED, ARCHIVED | Full pair list with public descriptions; own Santa and their private message (host too sees the list)

## Account

| Method    | Path              | Purpose                        |
| --------- | ----------------- | ------------------------------ |
| GET       | /me/rooms         | My rooms with phase            |
| GET/PATCH | /me/notifications | List, mark read, mute settings |
| GET       | /me/export        | Own data (JSON)                |
| DELETE    | /me               | Delete account                 |

## System

| Method | Path        | Purpose             |
| ------ | ----------- | ------------------- |
| GET    | /api/health | Liveness + DB check |
