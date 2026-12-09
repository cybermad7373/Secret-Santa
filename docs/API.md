# API

JSON over HTTPS under `/api/v1`. Session cookie auth (Auth.js). Mutations accept `Idempotency-Key`. Every handler: parse (Zod) → session → `applyDueTransitions` → `policy.can` → service. Errors use `{ error: { code, message } }` with codes like `NOT_ALLOWED_IN_PHASE`, `FORBIDDEN`, `CONFLICT`, `VALIDATION`, `RATE_LIMITED`.

Server components may call services directly instead of these routes; both paths go through the same policy.

"Phase" lists where the call is allowed; anything else returns `409 NOT_ALLOWED_IN_PHASE`.

## Rooms (admin)

| Method      | Path                         | Phase                                         | Purpose                                                                                           |
| ----------- | ---------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| POST        | /rooms                       | —                                             | Create draft                                                                                      |
| PATCH       | /rooms/:id                   | DRAFT; dates of future phases later           | Update config                                                                                     |
| POST        | /rooms/:id/publish           | DRAFT                                         | → OPEN                                                                                            |
| POST        | /rooms/:id/lock              | OPEN                                          | → LOCKED (body: `confirm: true`)                                                                  |
| POST        | /rooms/:id/reopen            | LOCKED                                        | → OPEN                                                                                            |
| POST        | /rooms/:id/assign            | LOCKED                                        | Run assignment → ASSIGNED; returns `{ ok }` or `{ infeasible, conflicts }` (names only, no pairs) |
| POST        | /rooms/:id/advance           | ASSIGNED…GUESSING                             | Force next phase (body: `to`)                                                                     |
| POST        | /rooms/:id/reveal            | GUESSING (or COLLECTION if guessing disabled) | → REVEALED                                                                                        |
| POST        | /rooms/:id/archive           | REVEALED                                      | → ARCHIVED                                                                                        |
| POST        | /rooms/:id/cancel            | before REVEALED                               | → CANCELLED (body: `confirm_name`)                                                                |
| GET         | /rooms/:id/dashboard         | any                                           | Counts only                                                                                       |
| GET         | /rooms/:id/audit             | any                                           | Audit entries                                                                                     |
| POST        | /rooms/:id/reminders         | GIFT_DROP                                     | Remind pending (rate limited)                                                                     |
| GET/PUT     | /rooms/:id/exclusions        | DRAFT…LOCKED                                  | Pairs                                                                                             |
| POST        | /rooms/:id/exclusions/import | DRAFT…LOCKED                                  | From previous room                                                                                |
| POST/DELETE | /rooms/:id/admins            | any pre-ARCHIVED                              | Co-admins (owner only)                                                                            |
| GET         | /rooms/:id/export            | REVEALED, ARCHIVED                            | Public summary CSV/PDF                                                                            |

## Participants (admin)

| Method | Path                                  | Phase               | Purpose                             |
| ------ | ------------------------------------- | ------------------- | ----------------------------------- |
| GET    | /rooms/:id/participants               | any                 | Names + status only                 |
| DELETE | /rooms/:id/participants/:pid          | OPEN                | Remove                              |
| POST   | /rooms/:id/participants/:pid/withdraw | ASSIGNED…COLLECTION | Withdraw (re-link only in ASSIGNED) |
| POST   | /rooms/:id/participants/late          | ASSIGNED            | Add late participant (splice)       |

## Join and profile (participant)

| Method  | Path                   | Phase              | Purpose                                    |
| ------- | ---------------------- | ------------------ | ------------------------------------------ |
| GET     | /join/:token           | —                  | Room preview (name, dates, budget)         |
| POST    | /join/:token           | OPEN               | Join; body `display_name`                  |
| POST    | /join-by-code          | OPEN               | Body `code`, `display_name` (rate limited) |
| PATCH   | /rooms/:id/me          | OPEN…ASSIGNED      | Change display name (OPEN only)            |
| DELETE  | /rooms/:id/me          | OPEN               | Leave                                      |
| GET/PUT | /rooms/:id/me/wishlist | PUT: OPEN…ASSIGNED | Own wishlist                               |

## Match and gift (participant)

| Method  | Path                    | Phase                       | Purpose                                     |
| ------- | ----------------------- | --------------------------- | ------------------------------------------- |
| GET     | /rooms/:id/me/match     | ASSIGNED…COLLECTION         | Own receiver + their wishlist               |
| POST    | /rooms/:id/me/match/ack | ASSIGNED…GIFT_DROP          | "I've seen my match"                        |
| GET     | /rooms/:id/me/tag       | GIFT_DROP                   | Tag data (receiver name, room, pickup code) |
| POST    | /rooms/:id/me/placed    | GIFT_DROP                   | Mark placed (idempotent)                    |
| GET/PUT | /rooms/:id/me/card      | PUT: GIFT_DROP after placed | Own reveal card                             |
| POST    | /rooms/:id/me/collected | COLLECTION, GUESSING        | Body optional `pickup_code`                 |
| POST    | /rooms/:id/me/missing   | COLLECTION                  | Flag missing gift                           |

## Guessing and reveal

| Method | Path                           | Phase                                  | Purpose                                                             |
| ------ | ------------------------------ | -------------------------------------- | ------------------------------------------------------------------- |
| GET    | /rooms/:id/me/guesses          | GUESSING…                              | Own attempts + candidate list                                       |
| POST   | /rooms/:id/me/guesses          | GUESSING                               | Body `participant_id`; returns `correct` and `attempts_left`        |
| GET    | /rooms/:id/reveal              | REVEALED, ARCHIVED                     | Pairs, public lines, results, leaderboard                           |
| GET    | /rooms/:id/me/private-message  | REVEALED                               | Own private message (receiver)                                      |
| PUT    | /rooms/:id/me/thanks           | REVEALED                               | Emoji + note to own Santa                                           |
| POST   | /rooms/:id/me/report           | REVEALED                               | Report own private message                                          |
| GET    | /rooms/:id/moderation          | GUESSING (non-playing admin), REVEALED | Public lines without giver names before reveal                      |
| POST   | /rooms/:id/cards/:cardRef/hide | same                                   | Hide/unhide public line (`cardRef` is opaque, not a participant id) |
| GET    | /rooms/:id/reports             | REVEALED, ARCHIVED                     | Reported messages (admin)                                           |

## Account

| Method    | Path              | Purpose                        |
| --------- | ----------------- | ------------------------------ |
| GET       | /me/rooms         | My rooms with phase            |
| GET/PATCH | /me/notifications | List, mark read, mute settings |
| GET       | /me/export        | Own data (JSON)                |
| DELETE    | /me               | Delete account                 |

## System

| Method | Path           | Purpose                                                                |
| ------ | -------------- | ---------------------------------------------------------------------- |
| POST   | /api/cron/tick | Advance due rooms, send reminders, drain outbox (Bearer `CRON_SECRET`) |
| GET    | /api/health    | Liveness + DB check                                                    |
