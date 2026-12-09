# Secret Santa — Product Specification (v2)

Single source of truth for behavior. v2 = original spec + fixes listed in [REVIEW.md](REVIEW.md). Section references like "(R:A1)" point to the review item that introduced a change.

---

## 1. Roles

| Role                          | Who                                    | Powers                                                                                                                                        | Never sees                                                                                                        |
| ----------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Admin**                     | Creates the room; may also participate | Configure room, lock/reopen, run assignment, advance phases, withdraw/add participants, send reminders, moderate public lines, archive/cancel | Giver→receiver mapping, private messages (except ones a receiver reports), wishlists of others, per-person status |
| **Co-admin** (optional, R:C5) | Appointed by admin                     | Same as admin except deleting the room or removing other admins                                                                               | Same as admin                                                                                                     |
| **Participant**               | Anyone who joins via link, QR or code  | Wishlist, see own receiver, place gift, reveal card, collect, guess, view reveal, thank Santa                                                 | Anyone else's receiver until REVEALED                                                                             |
| **System**                    | Cron tick + rules engine               | Assignment, phase gates, reminders, auto-transitions, archival                                                                                | —                                                                                                                 |

An admin who participates is treated exactly like any participant for secret data. Admin powers never widen what their participant seat can read.

---

## 2. Identity and access

- **Login:** SSO (Microsoft Entra ID, Google) preferred; email magic link as fallback. No anonymous joins.
- **Magic links (R:A1):** single use, 10-minute expiry, bound to the requesting browser via a nonce cookie. A forwarded link does not work on another device.
- **Domain restriction (R:D4):** a room may list allowed email domains; others cannot join. Matching is exact (`corp.com` does not admit `mail.corp.com`).
- **One identity = one seat per room.** Re-scanning the QR reopens the same seat.
- **Display names** are unique per room (case-insensitive). On clash the system suggests a suffix ("Priya S.") and the user can edit it.
- **Sensitive views** (receiver, wishlist of receiver, private message) require an authenticated session. Emails only ever link to the app, never to a login token.
- **Room code:** 8 characters from an unambiguous alphabet (no 0/O/1/I/L). Join by code is rate limited.

---

## 3. Room lifecycle

```
DRAFT → OPEN ⇄ LOCKED → ASSIGNED → GIFT_DROP → COLLECTION → GUESSING → REVEALED → ARCHIVED
                                                          └──────(guessing disabled)──────┘
any state before REVEALED → CANCELLED
```

Transitions are one-way except `LOCKED → OPEN` (before assignment). Every transition is written to the audit log with actor (user or `system`), from/to status and time.

### 3.1 Transition table (R:C1)

| From → To                    | Manual trigger                                          | Automatic trigger                                            | Guard                    | If guard fails                                                                 |
| ---------------------------- | ------------------------------------------------------- | ------------------------------------------------------------ | ------------------------ | ------------------------------------------------------------------------------ |
| DRAFT → OPEN                 | Admin "Publish"                                         | —                                                            | Config valid (§3.2)      | Show errors                                                                    |
| OPEN → LOCKED                | Admin "Lock" (confirm modal: "12 joined / 12 expected") | At `join_deadline`                                           | Active ≥ 3               | Room stays OPEN with joins closed; admin notified to extend deadline or cancel |
| LOCKED → OPEN                | Admin "Reopen"                                          | —                                                            | No assignment yet        | —                                                                              |
| LOCKED → ASSIGNED            | Admin "Run assignment"                                  | At `drop_start` if still LOCKED (admin reminded 24 h before) | Assignment feasible (§4) | Room stays LOCKED; admin told which exclusions conflict                        |
| ASSIGNED → GIFT_DROP         | Admin "Open drop early"                                 | At `drop_start`                                              | —                        | —                                                                              |
| GIFT_DROP → COLLECTION       | Admin "Force advance"                                   | At `collection_at`                                           | —                        | —                                                                              |
| COLLECTION → GUESSING        | Admin "Force advance"                                   | At `guess_open_at`                                           | Guessing enabled (§3.8)  | Go to REVEALED instead, at `guess_open_at`                                     |
| GUESSING → REVEALED          | Admin "Reveal"                                          | At `reveal_at`                                               | —                        | —                                                                              |
| REVEALED → ARCHIVED          | Admin "Archive now"                                     | At `reveal_at + archive_after_days`                          | —                        | —                                                                              |
| any pre-REVEALED → CANCELLED | Admin "Cancel room" (type room name to confirm)         | —                                                            | —                        | —                                                                              |

Automatic transitions are idempotent and evaluated from stored timestamps (§8).

### 3.2 DRAFT — create room

Admin provides:

- Name, optional description
- Expected participant count (only used in the lock confirmation)
- Budget min–max and currency (ISO 4217)
- Time zone (IANA, default from admin's browser) (R:C3)
- Dates: `join_deadline`, `drop_start`, `drop_end`, `collection_at`, `guess_open_at`, `reveal_at`
- Drop location text
- Allowed email domains (optional)
- Exclusion pairs (optional; can be added until assignment; "import last year's pairs" from a previous room, R:D5)
- Admin participates? (yes/no)
- Assignment mode: **Random** (default) or **Ring** (R:A3)
- Scoring/leaderboard on/off
- `archive_after_days` (default 30) and archive mode: _keep public summary_ or _delete everything_
- Co-admins (optional)

Validation:

- `join_deadline < drop_start < drop_end ≤ collection_at ≤ guess_open_at < reveal_at`, all in the future at publish
- budget_min ≤ budget_max, both ≥ 0
- Text limits: name 80, description 500, location 200

System generates the room code, join link and QR.

### 3.3 OPEN — join

Participant: open link/QR → log in → set display name → fill wishlist (likes, dislikes, sizes, allergies, please avoid, up to 5 links). The wishlist is visible later **only to their Santa**. Participants can leave freely.

Admin sees joined vs expected and the list of display names, and can remove a wrong entry. Someone who left can rejoin with the same link; someone the admin removed cannot rejoin on their own.

Any signed-in user can host a room. Sharing options once the room is OPEN: invite link, QR code (rendered on our server, downloadable as PNG), room code typed at `/join`, the device share sheet, WhatsApp / email / SMS with a prepared message, and a printable poster. A room code only resolves once the room has been published.

Joins close at `join_deadline` or lock, whichever is first. Max 200 participants (R:E7).

### 3.4 LOCKED — roster frozen

No joins or leaves. Wishlists still editable. Admin can Reopen or Run assignment. Exclusions still editable.

### 3.5 ASSIGNED — secret pairing

The system runs the assignment (§4) and stores it encrypted (§9).

Each participant sees: "You are Secret Santa for **[Name]**", the receiver's wishlist, budget, key dates. They get an email "Your match is ready — open the app" (no name). They tap **"I've seen my match"**. Admin sees _Assigned ✔ / Acknowledged 10/12_.

Wishlists stay editable; if a receiver edits theirs, their Santa gets an in-app notice "Your receiver updated their wishlist" (R:D2).

**Withdrawal (before GIFT_DROP)** — admin marks participant X Withdrawn:

1. Blocked if active participants would fall below 3 (R:B3).
2. Direct splice: X's giver G now gives to X's receiver R.
3. If G→R violates an exclusion or would be a self-match, find one other edge G2→R2 such that G→R2 and G2→R are both allowed; apply the swap (R:B2).
4. Everyone whose receiver changed gets "Your match has changed, please check the app" and must acknowledge again.
5. If no repair exists, admin is told; full re-run is allowed only if nobody has acknowledged yet.

X loses access to the room's secret views; their wishlist and reveal card are deleted.

**Late participant (before GIFT_DROP, R:B4)** — admin adds L (L must already have an account or receives an invite): pick a random edge A→B where A→L and L→B are allowed; replace with A→L→B. Only A is notified.

### 3.6 GIFT_DROP — buy, tag, place

Opens at `drop_start`. Wishlists freeze.

1. **Gift tag:** printable/showable tag with receiver's display name, room name, and a **pickup code + QR** that identifies the receiver's slot only (R:D1). No giver information.
2. **"Gift placed"** — idempotent, records time. Allowed until COLLECTION starts. `placed_at` is never shown to anyone.
3. **Reveal card** (unlocked after "Gift placed"):
   - Public: "Describe [Receiver] in a few lines" — max 300 chars, passes the content filter (R:A6)
   - Private: "Your personal message to [Receiver]" — max 1000 chars
   - Hint: _"Don't mention anything only you would know — it gives you away!"_
   - Editable until COLLECTION starts.

Admin sees _Gifts placed 9/12_ and a "Remind pending" button (rate limited to once per 6 h). Reminders go automatically at `drop_end − 24 h` and `drop_end − 2 h` to anyone not marked placed.

Missing reveal card at reveal: public line becomes _"Your Santa was a little shy this year 🎅"_; no private message.

**Withdrawal during or after GIFT_DROP:** no re-link. If the withdrawn person had not placed, their receiver is flagged "to be handled offline" and the admin dashboard says so. If they had placed, the gift stays and their receiver is marked "no Santa" for guessing (R:D3).

### 3.7 COLLECTION — pick up

- Receiver scans the tag QR or enters the pickup code → "Gift collected". Manual "Gift collected" button also available.
- **"My gift isn't here"** → admin notified with receiver's name only; the defaulting giver is privately nudged; receiver's status shows "being handled".
- Admin can force-advance.

### 3.8 GUESSING — who was my Santa?

**Enabled only if** active participants with a Santa ≥ 6 (R:A2). Otherwise the room goes straight to REVEALED at `guess_open_at`, and the wizard and lock modal say so in advance.

- Guess list: all active participants except yourself (withdrawn excluded; non-participating admin excluded).
- 3 attempts. Feedback only _"Not them — 2 attempts left"_ or _"Correct!"_. No undo.
- Receivers with "no Santa" skip guessing.
- Public lines stay hidden.
- Scoring (if on): 3 / 2 / 1 / 0.
- Admin sees _Guessed 7/12_ (finished, either correct or out of attempts).

### 3.9 REVEALED

Triggered by admin or `reveal_at`.

Everyone sees:

- Full giver → receiver list (withdrawn people omitted)
- Public lines with the Santa's name (or "[hidden by admin]")
- Own private message (receiver only, in-app only)
- Guess results and leaderboard (if enabled)
- **Thank my Santa** — one emoji + optional 140-char note, visible to the Santa

Moderation:

- Admin can hide any public line at any time after reveal.
- Non-participating admin may also hide lines during GUESSING (moderation hold, without giver names) (R:A6).
- **Report private message** (receiver only): discloses that one message and its author to the admins, logged in the audit log (R:A5).

Room becomes read-only except thank-you notes, hide actions and reports.

### 3.10 ARCHIVED

At `reveal_at + archive_after_days`, or by admin:

- _Keep public summary:_ delete wishlists, private messages, guesses detail, thank-you notes, gift statuses; keep pair list + public lines (non-hidden).
- _Delete everything:_ remove all room data; keep only an audit stub (room id, dates, counts).
- The room key is destroyed (crypto-shredding) so backups cannot restore secrets.
- Warning email 7 days before: "Private messages will be deleted on DD-MM-YYYY".
- Export (CSV/PDF) of public summary available before and after archive. Exports never contain private messages or wishlists.

### 3.11 CANCELLED

All participants notified "This room was cancelled". All room data deleted except the audit stub; room key destroyed.

---

## 4. Assignment algorithm

Input: active participants P (n ≥ 3), exclusion pairs E (symmetric), mode.

**Allowed graph:** edge g→r allowed if g ≠ r and {g, r} ∉ E.

**Random mode (default):**

1. Feasibility: find a perfect matching in the bipartite graph givers × receivers over allowed edges (Hopcroft–Karp). If none, report the Hall-violating set ("These 3 people can only give to these 2 people") and stop.
2. Sample: draw a uniform random permutation (CSPRNG); accept if every edge is allowed. Up to 10 000 tries.
3. Fallback: randomized matching (shuffle adjacency, then augment) — valid but not perfectly uniform; record `algorithm = fallback` on the assignment.

**Ring mode:** shuffle (Sattolo's algorithm) with rejection on exclusions up to 10 000 tries, then randomized backtracking for a Hamiltonian cycle with a time cap of 2 s. On failure: "Could not find a ring with these exclusions — try Random mode or remove an exclusion."

Output: a set of (giver, receiver) rows, `version = 1`. Re-links and late joins increment version and keep history encrypted.

Properties covered by tests (property-based): no self-match, permutation (each person gives once and receives once), exclusions honored, ring mode is a single cycle, distribution roughly uniform over many runs.

---

## 5. Notifications

All notifications are in-app; the "Email" column lists ones also emailed. Emails contain no names of receivers, no message text, no login tokens.

| Event                                  | Email | Recipient        | Content                                          |
| -------------------------------------- | ----- | ---------------- | ------------------------------------------------ |
| Joined room                            | —     | Joiner           | Welcome, dates, budget                           |
| Roster locked                          | ✔     | All              | "Assignments coming soon"                        |
| Join deadline passed below minimum     | ✔     | Admins           | Extend or cancel                                 |
| Assignment pending (drop_start − 24 h) | ✔     | Admins           | "Run assignment or it will run automatically"    |
| Assigned                               | ✔     | All              | "Your match is ready — open the app"             |
| Match changed                          | ✔     | Affected givers  | "Please re-check your match"                     |
| Receiver updated wishlist              | —     | That Santa       | "Your receiver updated their wishlist"           |
| Drop reminder (drop_end − 24 h, −2 h)  | ✔     | Not yet placed   | "Don't forget to place your gift"                |
| Collection open                        | ✔     | All              | Location and time                                |
| Gift missing nudge                     | ✔     | Defaulting giver | "Your gift hasn't been found at the drop spot"   |
| Gift missing flag                      | ✔     | Admins           | Receiver's display name                          |
| Guessing open                          | ✔     | Guessers         | "Make your 3 guesses"                            |
| Revealed                               | ✔     | All              | "The reveal is live — log in"                    |
| Thank-you received                     | —     | Santa            | Emoji + note                                     |
| Message reported                       | ✔     | Admins           | "A private message was reported — review in app" |
| Archive warning (−7 days)              | ✔     | All              | Deletion date                                    |
| Room cancelled                         | ✔     | All              | Cancelled notice                                 |

Users can mute non-critical emails per room; critical ones (assigned, match changed, collection open, revealed) cannot be muted.

---

## 6. Screens

### Admin

1. Create room wizard (basics → dates → rules → review)
2. Room dashboard — phase stepper, counts (joined / acknowledged / placed / collected / guessed), next action, reminder button, warnings (below minimum, offline-handling flags)
3. Participants — list; remove (OPEN), withdraw / add late (ASSIGNED), co-admins
4. Exclusions — pairs editor, import from previous room
5. Moderation — public lines with hide toggle (rules in §3.9); reported messages
6. Audit log
7. Settings — dates (editable only for future phases), archive options, cancel room

### Participant

1. Join / display name
2. My wishlist
3. My match — receiver, their wishlist, budget, dates, acknowledgement
4. Gift tag (print view) + "Gift placed"
5. Reveal card — public + private editors with counters
6. Collection — scan QR / enter code / "My gift isn't here"
7. Guess — 3-attempt picker
8. Reveal — pairs, public lines, my private message, leaderboard, thank my Santa, report
9. My rooms (home) — list of rooms and their phase
10. Account — notification settings, export my data, delete account

---

## 7. Data model (logical)

See [DATA-MODEL.md](DATA-MODEL.md) for the full schema. Changes from v1: Room gains `timezone`, `currency`, `allowed_domains`, `assignment_mode`, `archive_mode`, `version`, `wrapped_room_key`; Assignment keyed by giver with encrypted receiver and blind index; GiftStatus and RevealCard keyed by giver participant; new entities RoomAdmin, Reaction, Report, Notification, EmailOutbox, IdempotencyRecord.

---

## 8. Time and scheduling

- All timestamps stored UTC; displayed in the room's time zone.
- **Deadline-driven state machine:** a pure function `dueTransition(room, now)` returns the transition (if any) that the timestamps require. It runs:
  - from a cron tick every minute over rooms with a passed deadline, and
  - lazily at the start of every request for that room.
- Applying a transition locks the room row, re-checks the guard and version, updates status, writes the audit entry and queues notifications in the same transaction.
- Reminders are rows in a `scheduled_reminder` table with a unique key (room, kind, fire_at); the tick sends due ones and marks them sent in the same transaction as the outbox insert.
- Emails go through a transactional **outbox**; a sender drains it with retries and exponential backoff. A crash never loses or duplicates a notification.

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
- **Encryption at rest:** per-room data key (AES-256-GCM), wrapped with a master key from env/KMS. Encrypted: assignment receiver, private text, wishlist fields. Receiver lookup via `HMAC-SHA256(room_key, receiver_id)` blind index.
- **Crypto-shredding** on archive/cancel: destroy `wrapped_room_key`.
- **Never logged:** receiver ids, wishlist content, card text. Logger redacts by field name.
- **Rate limits:** login request (5 / 15 min per email), join by code (20 / h per user), guess (one in flight per user).
- **Idempotency:** mutating actions accept an `Idempotency-Key`; repeats return the stored result.
- **Headers:** strict CSP, HSTS, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` (keeps room URLs out of third-party logs).
- **Audit log** is append-only from the app's point of view.

### 9.3 Data retention and user rights

- Archive deletes as per §3.10.
- Account deletion: removes the user's wishlists, cards, guesses and reactions in active rooms (as if withdrawn); in revealed/archived rooms their display name becomes "Former participant".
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
