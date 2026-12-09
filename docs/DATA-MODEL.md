# Data Model

Logical schema for PostgreSQL (Prisma). `_enc` columns are AES-256-GCM ciphertext under the room key; `_bidx` are HMAC blind indexes. All timestamps are `timestamptz` (UTC).

Auth.js tables (`Account`, `Session`, `VerificationToken`) are omitted.

## User

| Field                  | Type          | Notes                  |
| ---------------------- | ------------- | ---------------------- |
| id                     | uuid          |                        |
| email                  | citext unique |                        |
| name                   | text          | from SSO, optional     |
| created_at, deleted_at | timestamptz   | soft-delete then purge |

## Room

| Field                                                                        | Type           | Notes                                                                                         |
| ---------------------------------------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------- |
| id                                                                           | uuid           |                                                                                               |
| code                                                                         | char(8) unique | unambiguous alphabet                                                                          |
| join_token                                                                   | text unique    | long random, used in link/QR                                                                  |
| owner_id                                                                     | uuid → User    |                                                                                               |
| name, description                                                            | text           | 80 / 500                                                                                      |
| status                                                                       | enum           | DRAFT, OPEN, LOCKED, ASSIGNED, GIFT_DROP, COLLECTION, GUESSING, REVEALED, ARCHIVED, CANCELLED |
| version                                                                      | int            | optimistic concurrency                                                                        |
| expected_count                                                               | int            |                                                                                               |
| budget_min, budget_max                                                       | numeric(10,2)  |                                                                                               |
| currency                                                                     | char(3)        | ISO 4217                                                                                      |
| timezone                                                                     | text           | IANA                                                                                          |
| join_deadline, drop_start, drop_end, collection_at, guess_open_at, reveal_at | timestamptz    | ordered (SPEC §3.2)                                                                           |
| next_deadline_at                                                             | timestamptz    | indexed; drives the tick                                                                      |
| location                                                                     | text           | 200                                                                                           |
| allowed_domains                                                              | text[]         | empty = any                                                                                   |
| admin_participates                                                           | bool           |                                                                                               |
| assignment_mode                                                              | enum           | RANDOM, RING                                                                                  |
| scoring_enabled                                                              | bool           |                                                                                               |
| guessing_enabled                                                             | bool           | computed at GUESSING time (≥ 6 with a Santa)                                                  |
| archive_after_days                                                           | int            | default 30                                                                                    |
| archive_mode                                                                 | enum           | KEEP_PUBLIC, DELETE_ALL                                                                       |
| wrapped_room_key                                                             | bytea null     | null after shredding                                                                          |
| key_version                                                                  | int            | master key version                                                                            |
| created_at, published_at, revealed_at, archived_at                           | timestamptz    |                                                                                               |

## RoomAdmin

| room_id, user_id | PK | role: OWNER, CO_ADMIN |

## Participant

| Field                   | Type             | Notes                                 |
| ----------------------- | ---------------- | ------------------------------------- |
| id                      | uuid             |                                       |
| room_id, user_id        | unique pair      | one seat per identity                 |
| display_name            | text             | unique per room, case-insensitive     |
| status                  | enum             | ACTIVE, LEFT, REMOVED, WITHDRAWN      |
| santa_state             | enum             | HAS_SANTA, NO_SANTA, OFFLINE_HANDLING |
| acknowledged_at         | timestamptz null | reset on match change                 |
| joined_at, withdrawn_at | timestamptz      |                                       |

## Wishlist (1:1 Participant)

| participant_id | PK |
| likes_enc, dislikes_enc, sizes_enc, allergies_enc, avoid_enc, links_enc | bytea |
| updated_at | timestamptz |

## Exclusion

| room_id, participant_a, participant_b | unique, a < b |

## Assignment

| Field         | Type               | Notes                                   |
| ------------- | ------------------ | --------------------------------------- |
| id            | uuid               |                                         |
| room_id       | uuid               |                                         |
| giver_id      | uuid → Participant | unique per (room, version is current)   |
| receiver_enc  | bytea              | encrypted receiver participant id       |
| receiver_bidx | bytea              | HMAC(room_key, receiver_id); indexed    |
| version       | int                | increments on relink/splice             |
| is_current    | bool               | history rows kept until archive         |
| algorithm     | enum               | UNIFORM, FALLBACK, RING, RELINK, SPLICE |
| created_at    | timestamptz        |                                         |

## GiftStatus (keyed by giver)

| giver_id | PK → Participant |
| pickup_code | char(6) | unique per room; printed on tag; maps to receiver slot |
| placed_at, collected_at, missing_flagged_at | timestamptz null | never exposed raw |

Note: `pickup_code` resolves to a receiver through the assignment, server-side only.

## RevealCard (keyed by giver)

| giver_id | PK |
| public_text | text (300) | plaintext: becomes public at reveal |
| private_enc | bytea | |
| submitted_at, updated_at | timestamptz |
| hidden_by_admin_id, hidden_at | null |

## Guess

| participant_id, attempt_no (1–3) | PK |
| guessed_participant_id | uuid |
| is_correct | bool |
| created_at | timestamptz |

## Reaction (thank my Santa)

| receiver_id | PK | emoji, note (140), created_at |

## Report

| id, room_id, reporter_id (receiver), created_at, resolved_at, resolved_by |
Disclosure of the reported message is computed on read for admins; no copy stored.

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

- `room(next_deadline_at) WHERE status NOT IN ('ARCHIVED','CANCELLED')`
- `assignment(room_id, receiver_bidx) WHERE is_current`
- `participant(room_id, lower(display_name))` unique
- `email_outbox(status, next_attempt_at)`
