# Secret Santa — Product Specification (v2)

Single source of truth for behavior. v2 = original spec + fixes listed in [REVIEW.md](REVIEW.md). Section references like "(R:A1)" point to the review item that introduced a change.

---

## 1. Roles

| Role                          | Who                                    | Powers                                                                                                                                                                  | Never sees                                                                               |
| ----------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **Admin**                     | Creates the room; may also participate | Edit room details, remove people while joining is open, and move the room forward one step at a time: open, freeze, draw names, reveal, close; cancel before the reveal | Giver→receiver mapping before the reveal, anyone's card text or who wrote one (only a count), per-person description/message progress |
| **Co-admin** (optional, R:C5) | Appointed by admin                     | Same as admin except deleting the room or removing other admins                                                                                                         | Same as admin                                                                            |
| **Participant**               | Anyone who joins via link, QR or code  | See own receiver, "I've seen my match", mark the gift as placed, then write a public description and a private message to their receiver, view the reveal and open their own card | Anyone else's receiver or card until REVEALED (and others' messages ever)                |

An admin who participates is treated exactly like any participant for secret data. Admin powers never widen what their participant seat can read.

---

## 2. Identity and access

- **Login:** SSO (Microsoft Entra ID, Google) preferred; email + password account or email magic link as fallback. No anonymous joins.
- **Password accounts:**
  - **Sign-up** asks for name, email and password (typed twice). No user row is created until the user opens the confirmation link: single use, 30-minute expiry, bound to the signing-up browser like magic links. Confirming marks the email verified. If the email already belongs to an SSO or magic-link account, confirming adds the password to that account.
  - **Password rules** (NIST SP 800-63B): 12–128 characters after Unicode NFKC normalization; no composition rules; rejected if common, a single repeated character, or built from the user's name, email or the app name. Stored as scrypt hashes only.
  - **No account enumeration:** sign-up, sign-in and reset answer the same whether or not the email has an account. Sign-in errors say only "Email or password is incorrect". A sign-up for an email that already has a password emails the owner a notice instead of a link. Emails are sent after the response so timing does not differ.
  - **Forgot password** emails a reset link (single use, 15-minute expiry, browser-bound) only to accounts that have a password; a password-less account gets a note on how it signs in. Opening a link only shows a page; using it needs a button press, so mail scanners cannot spend it. A weak new password does not use up the link. A reset signs the account out on every device and emails a "password changed" notice.
- **Magic links (R:A1):** single use, 10-minute expiry, bound to the requesting browser via a nonce cookie. A forwarded link does not work on another device.
- **One identity = one seat per room.** Re-scanning the QR reopens the same seat.
- **Display names** are unique per room (case-insensitive). On clash the system suggests a suffix ("Priya S.") and the user can edit it.
- **Sensitive views** (receiver, private message) require an authenticated session. Emails only ever link to the app, never to a login token, except the login emails themselves (magic link, sign-up confirmation, password reset).
- **Room code:** 8 characters from an unambiguous alphabet (no 0/O/1/I/L). Join by code is rate limited.

---

## 3. Room lifecycle

```
DRAFT → OPEN → LOCKED → ASSIGNED → REVEALED → ARCHIVED
  └───────┴───────┴─────────┴──→ CANCELLED
```

There are **no deadlines and no automatic transitions**. The host moves the room forward by pressing one button per step, whenever the group is ready. Every step:

- is available only when the step before it is done (the page shows only the next step's button),
- happens only after the host confirms in a dialog that says what will change,
- is one-way: nothing can be undone, and a step cannot be repeated,
- is checked again on the server (`policy.can` for role and phase, room row lock, status + version guard), so a stale page or a double click is refused instead of applied twice,
- is written to the audit log with actor, from/to status and time, in the same transaction.

### 3.1 Transition table (R:C1)

| From → To                    | Host button (confirm dialog)                         | Guard                   | If guard fails                  |
| ---------------------------- | ---------------------------------------------------- | ----------------------- | ------------------------------- |
| DRAFT → OPEN                 | "Open room for joining"                              | —                       | —                               |
| OPEN → LOCKED                | "Freeze the room" (shows head count)                 | Active participants ≥ 3 | Button disabled; server refuses |
| LOCKED → ASSIGNED            | "Draw names"                                         | Active participants ≥ 3 | Server refuses                  |
| ASSIGNED → REVEALED          | "Reveal the Santas" (shows seen-match / card counts) | —                       | —                               |
| REVEALED → ARCHIVED          | "Close the room"                                     | —                       | —                               |
| any pre-REVEALED → CANCELLED | "Cancel room" (type the room name to confirm)        | Typed name matches      | Server refuses                  |

There is no "reopen": once frozen, the roster stays frozen.

### 3.2 DRAFT — create room

Host provides only:

- Name (required), optional note for everyone
- Budget min–max (optional) and currency (ISO 4217)
- Where gifts are exchanged (optional text)
- "I'm taking part too" (yes/no; only while DRAFT, afterwards the host joins through the invite link or leaves like anyone)

Validation: budget_min ≤ budget_max, both ≥ 0; text limits name 80, note 500, place 200.

Name, note, budget and place stay editable until the reveal; they never affect the draw. The system generates the room code, join link and QR.

### 3.3 OPEN — join

Participant: open link/QR → log in → set display name. Participants can leave freely.

The host sees how many have joined and the list of display names, and can remove a wrong entry (confirm first). Someone who left can rejoin with the same link; someone the host removed cannot rejoin on their own.

Any signed-in user can host a room. Sharing options once the room is OPEN: invite link, QR code (rendered on our server, downloadable as PNG), room code typed at `/join`, the device share sheet, WhatsApp / email / SMS with a prepared message, and a printable poster. A room code only resolves once the room has been published.

Joins close when the host freezes the room. Max 200 participants (R:E7).

### 3.4 LOCKED — frozen

No joins, leaves or removals. The host's only forward step is "Draw names".

### 3.5 ASSIGNED — names drawn

The system draws names (§4) and stores each giver's receiver encrypted (§9).

Each participant sees "You're the Secret Santa for **[Name]**" and taps **"I've seen my match"**. The page tells them a card will be needed once the gift is placed. When they have physically placed the gift they tap **"I've placed the gift"** (one-way, timestamped, idempotent). Only then the two-field card unlocks:

- **Description** — a few lines describing the receiver (up to 300 characters), shown to everyone with the pair list at the reveal.
- **Private message** — a personal message for the receiver (up to 1000 characters), shown only to the receiver.

Both fields are encrypted and editable until the reveal. Before the reveal they are never readable by the host; after it, the description is public with the pair list and the message stays private to the receiver. In the roster the host sees each person's status — seen their match, gift placed — but never who drew whom. Card writing is shown as counts only: _cards written 5 / 10_. A host who participates sees their own card like any participant.

The reveal is not blocked while some gifts are unplaced or some cards are unwritten; the host decides using the counts and is warned in the confirmation dialog.

### 3.6 REVEALED

Triggered by the host. Everyone in the room (host included) sees the full giver → receiver list, and next to each pair the description that Santa wrote about their receiver. Each participant also sees who their own Santa was and the private message that Santa wrote for them — that message is visible only to its receiver. Cards can no longer be edited.

### 3.7 ARCHIVED — closed

Triggered by the host. The room is read-only. The pair list and each person's own card stay readable.

### 3.8 CANCELLED

Before the reveal the host can cancel by typing the room name. Assignments and cards are deleted and the room key is destroyed (crypto-shredding), so backups cannot be read either.

---

## 4. Assignment algorithm

Input: active participants P (n ≥ 3).

Draw a uniform random **derangement**: shuffle P with a CSPRNG (Fisher–Yates) and reject any shuffle where someone draws themselves (≈37% of shuffles are accepted, so this ends almost at once; capped at 10 000 tries). If the cap is ever hit, fall back to Sattolo's algorithm (a single random cycle), which never has a fixed point.

Output: one row per giver with the encrypted receiver and a blind index of the receiver (HMAC under the room key).

Properties covered by tests (property-based): no self-match, permutation (each person gives once and receives once), roughly uniform over derangements, valid even with an adversarial random source.

Exclusion pairs, ring mode, withdrawal re-linking and late joiners are not in this version.

---

## 5. Notifications

Planned, not built yet. All notifications will be in-app; these will also be emailed. Emails contain no names of receivers, no card text, no login tokens.

| Event          | Recipient | Content                              |
| -------------- | --------- | ------------------------------------ |
| Room frozen    | All       | "Names will be drawn soon"           |
| Names drawn    | All       | "Your match is ready — open the app" |
| Revealed       | All       | "The reveal is live — log in"        |
| Room cancelled | All       | Cancelled notice                     |

---

## 6. Screens

### Host

1. Create / edit room (name, note, budget, place, taking part)
2. Room page — host controls: progress track (Joining → Frozen → Names drawn → Revealed → Closed), counts (joined, seen match, gifts placed, cards written), one button for the next step behind a confirm dialog, "Cancel room"
3. Invite panel (OPEN) — link, QR, code, share sheet, poster
4. Who's in — names plus per-person seen-match and gift-placed status; remove while OPEN

### Participant

1. Join / display name
2. My match — receiver, "I've seen my match", "I've placed the gift", the description and private-message editors (which unlock after the gift is placed) (ASSIGNED)
3. Reveal — who my Santa was and their private message, the full pair list with public descriptions
4. My rooms (home)

---

## 7. Data model (logical)

See [DATA-MODEL.md](DATA-MODEL.md) for the full schema. Changes from v1: Room gains `timezone`, `currency`, `allowed_domains`, `assignment_mode`, `archive_mode`, `version`, `wrapped_room_key`; Assignment keyed by giver with encrypted receiver and blind index; GiftStatus and RevealCard keyed by giver participant; new entities RoomAdmin, Reaction, Report, Notification, EmailOutbox, IdempotencyRecord.

---

## 8. Time and scheduling

- All timestamps stored UTC.
- There are no scheduled transitions: every phase change is a host action (§3). The room records when each step happened (`published_at`, `locked_at`, `drawn_at`, `revealed_at`, `archived_at`, `cancelled_at`).

---

## 9. Security and privacy

### 9.1 Threat model

| Actor                                  | Trusted for secrets? | Must be prevented from                                                        |
| -------------------------------------- | -------------------- | ----------------------------------------------------------------------------- |
| Room admin / co-admin                  | No                   | Learning any pair or private message before reveal (except reported messages) |
| Other participants                     | No                   | Learning anyone's receiver or Santa before reveal                             |
| Someone with a forwarded email         | No                   | Logging in or seeing any secret                                               |
| Someone with a database dump or backup | No                   | Reading pairs or private messages                                             |
| System operator with app + key access  | Yes (accepted)       | — (policy: no access to production keys outside break-glass, logged)          |

### 9.2 Controls

- **Authorization on every endpoint**, central policy function `can(user, action, room)` that checks role and phase together. UI hiding is never the control.
- **Encryption at rest:** per-room data key (AES-256-GCM), wrapped with a master key from env (`MASTER_KEY_V1`). Encrypted: assignment receiver, card. Associated data binds each ciphertext to its room, table, column and row. Receiver lookup via `HMAC-SHA256(room_key, receiver_id)` blind index.
- **Crypto-shredding** on cancel: destroy `wrapped_room_key` and delete the ciphertext rows.
- **Never logged:** receiver ids, description or message text. Logger redacts by field name.
- **Rate limits:** magic-link request (5 / 15 min per email, 20 / h per IP), password sign-in (10 / 15 min per email, 30 / 15 min per IP), sign-up and password-reset requests (5 / 15 min per email, 10 / h per IP), link redemption (20 / 15 min per IP), join by code (20 / h per user), guess (one in flight per user). Counters live in Postgres and key on hashes, never raw emails or IPs.
- **Idempotency:** mutating actions accept an `Idempotency-Key`; repeats return the stored result.
- **Headers:** strict CSP, HSTS, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` (keeps room URLs out of third-party logs).
- **Audit log** is append-only from the app's point of view.

### 9.3 Data retention and user rights

- Archive deletes as per §3.10.
- Account deletion: removes the user's cards, guesses and reactions in active rooms (as if withdrawn); in revealed/archived rooms their display name becomes "Former participant".
- Self-service export of the user's own data (JSON).

### 9.4 Accepted residual risks

- Participants who share their receivers with each other can reconstruct parts of the mapping.
- Admin can infer small facts from their own notifications after admin actions (e.g. withdrawal).
- Writing style in the gift itself, or being seen at the drop spot.
- The operator with production key access could decrypt; mitigated by policy and break-glass logging, not by cryptography.

---

## 10. Non-functional requirements

- **Mobile-first:** usable at 360 px width; primary actions reachable one-handed; installable as a PWA (home-screen icon), no offline mode needed.
- **Accessibility:** WCAG 2.2 AA.
- **Performance:** p95 page load < 2 s on 4G for room pages; room sizes up to 200.
- **Reliability:** any automatic transition happens within 2 minutes of its deadline.
- **Browser support:** last 2 versions of Chrome, Safari (iOS), Edge, Firefox.
- **Localization:** English at launch; all strings externalized.
- **Observability:** structured logs, error tracking, a health endpoint, and an admin-invisible ops dashboard of tick lag and outbox backlog.
