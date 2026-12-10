# Data Model

Logical schema for PostgreSQL (Prisma). `_enc` columns are AES-256-GCM ciphertext under the room key; `_bidx` are HMAC blind indexes. All timestamps are `timestamptz` (UTC).

Auth.js tables (`Account`, `Session`, `VerificationToken`) and the login support tables (`MagicLinkBinding`, `PasswordCredential`, `AuthToken`, `RateLimit`; see `prisma/schema.prisma`) are omitted.

## User

| Field                  | Type          | Notes                  |
| ---------------------- | ------------- | ---------------------- |
| id                     | uuid          |                        |
| email                  | citext unique |                        |
| name                   | text          | from SSO, optional     |
| created_at, deleted_at | timestamptz   | soft-delete then purge |

## Room

| Field                                                                                 | Type           | Notes                                                        |
| ------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------ |
| id                                                                                    | uuid           |                                                              |
| code                                                                                  | char(8) unique | unambiguous alphabet                                         |
| join_token                                                                            | text unique    | long random, used in link/QR                                 |
| owner_id                                                                              | uuid → User    |                                                              |
| name, description                                                                     | text           | 80 / 500                                                     |
| status                                                                                | enum           | DRAFT, OPEN, LOCKED, ASSIGNED, REVEALED, ARCHIVED, CANCELLED |
| version                                                                               | int            | optimistic concurrency                                       |
| budget_min, budget_max                                                                | numeric(10,2)  | optional                                                     |
| currency                                                                              | char(3)        | ISO 4217                                                     |
| location                                                                              | text           | 200, where gifts are exchanged                               |
| admin_participates                                                                    | bool           |                                                              |
| wrapped_room_key                                                                      | bytea null     | created on first secret write; null after cancel (shredded)  |
| key_version                                                                           | int            | master key version                                           |
| created_at, published_at, locked_at, drawn_at, revealed_at, archived_at, cancelled_at | timestamptz    | when each host step happened                                 |

## RoomAdmin

| room_id, user_id | PK | role: OWNER, CO_ADMIN |

## Participant

| Field                   | Type             | Notes                                     |
| ----------------------- | ---------------- | ----------------------------------------- |
| id                      | uuid             |                                           |
| room_id, user_id        | unique pair      | one seat per identity                     |
| display_name            | text             | unique per room, case-insensitive         |
| status                  | enum             | ACTIVE, LEFT, REMOVED, WITHDRAWN          |
| acknowledged_at         | timestamptz null | "I've seen my match"; reset on draw       |
| gift_placed_at          | timestamptz null | "I've placed the gift"; reset on draw     |
| joined_at, withdrawn_at | timestamptz      |                                           |

## Assignment (one row per giver)

| Field         | Type                  | Notes                                        |
| ------------- | --------------------- | -------------------------------------------- |
| giver_id      | uuid PK → Participant |                                              |
| room_id       | uuid                  |                                              |
| receiver_enc  | bytea                 | encrypted receiver participant id            |
| receiver_bidx | bytea                 | HMAC(room_key, receiver_id); unique per room |
| created_at    | timestamptz           |                                              |

## Card (one row per giver)

| giver_id | PK → Participant |
| room_id | uuid |
| message_enc | bytea null | up to 1000 characters; the personal message, read by the receiver at the reveal |
| description_enc | bytea null | up to 300 characters; the receiver's description, public at the reveal |
| updated_at | timestamptz |

A card row exists only once the giver has saved something; both fields unlock after "I've placed the gift".

## AuditLog (append-only)

| id, room_id, actor_id null (null = system), action, from_status, to_status, meta jsonb (no secrets), created_at |

## Notification (in-app)

| id, user_id, room_id, kind, payload jsonb (no secrets), read_at, created_at |

## EmailOutbox

| id, to_user_id, template, payload jsonb (no secrets), status (PENDING, SENT, FAILED), attempts, next_attempt_at, sent_at, dedupe_key unique |

## ScheduledReminder

| room_id, kind, fire_at | unique | sent_at |

## IdempotencyRecord

| key, user_id | PK | response_status, response_body, created_at (TTL 24 h) |

## Indexes worth having from day one

- `assignment(room_id, receiver_bidx)` unique
- `participant(room_id, lower(display_name))` unique
- `email_outbox(status, next_attempt_at)`
