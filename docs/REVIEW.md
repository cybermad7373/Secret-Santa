# Spec Review — Gaps Found and How v2 Closes Them

This reviews the original "Secret Santa Application — Complete End-to-End Specification" (v1) from a build and operations point of view. Every item below is folded into [SPEC.md](SPEC.md) (v2). Items are ordered by impact.

Legend: **[Critical]** breaks a core promise (secrecy, fairness, privacy). **[Major]** causes a real failure in practice. **[Minor]** polish or edge case.

---

## A. Secrecy and privacy

### A1 [Critical] Magic-link emails are themselves a leak

v1 says "emails never contain names, only links to log in". But the login email _is_ a credential: anyone it is forwarded to becomes that user and sees their match.

**v2:** Magic links are single-use, expire in 10 minutes, and are bound to the browser that requested them (a nonce cookie set at request time must match on redemption). Notification emails link to the plain app URL, never to a login token. SSO (Microsoft/Google) is the preferred login; magic link is the fallback.

### A2 [Critical] Small rooms reveal everything

With 3 participants there are only two possible derangements, and both are 3-cycles. Knowing your own receiver reveals the full mapping. With 4 participants and 3 guesses, everyone is guaranteed to find their Santa.

**v2:** Minimum to lock stays 3 (the exchange still works), but the **guessing phase is only enabled when active participants ≥ 6**. Below that the room skips GUESSING and goes straight from COLLECTION to REVEALED. The admin sees this rule when creating the room and at lock.

### A3 [Critical] Single-cycle ring leaks information to guessers

In a single cycle with n ≥ 3, your Santa is never your own receiver. Every participant can strike one extra name from the guess list, and two colluding participants can chain their knowledge further.

**v2:** Default algorithm is a **uniform random derangement** (mutual pairs allowed), so your receiver remains a possible Santa. "Ring mode" (single cycle) stays available as an admin option for groups who like the chain format; the wizard warns that it makes guessing easier.

### A4 [Critical] "Encrypted mapping" had no threat model

Encrypting `receiver_id` means nothing if the key sits next to the data, and v1 still let `GiftStatus` and `RevealCard` hang off `assignment_id`, which a DB reader can join.

**v2:** Explicit threat model (SPEC §9). The room admin is untrusted for secrets; the system operator is trusted but database dumps alone must not reveal pairs. Per-room data key (AES-256-GCM) wrapped by a master key held outside the database. Receiver lookups use an HMAC blind index. Archive and cancel destroy the room key (crypto-shredding), so deleted data stays deleted in backups.

### A5 [Major] No way to report an abusive private message

Admin can never read private messages. In a workplace that blocks harassment reporting.

**v2:** The receiver can **Report** a private message. Reporting is the receiver's explicit consent to disclose that one message (and its author) to the admin. Nothing else becomes visible.

### A6 [Major] Public lines are moderated only after they go live

v1 lets the admin hide a line only at REVEALED, so an offensive line is shown to the room first.

**v2:** Automatic profanity/length filter on submit, plus an optional **moderation hold**: when the admin does not participate, they can review public lines (without giver names) during GUESSING and hide before reveal. A participating admin cannot pre-read lines (they could guess their own Santa from style); for them, moderation stays post-reveal.

### A7 [Minor] Side channels the admin can still read

Counts plus timing can hint at identities (for example, the admin withdraws X and notices they did not get a "match changed" notice, so they learn they were not X's giver).

**v2:** Documented as accepted risks (SPEC §9.4). Counts are shown in aggregate only, `placed_at` timestamps are never exposed to anyone, and admin actions that touch the mapping are listed in the audit log for the room.

---

## B. Assignment correctness

### B1 [Major] "Reshuffle N times, then give up" is wrong for exclusions

Random reshuffling can fail on a feasible configuration and can't tell the admin _why_ it failed.

**v2:** Feasibility is checked first with bipartite matching (Hall's theorem). If infeasible, the admin is told which participants are over-constrained. If feasible, sampling is rejection-based (uniform) with a randomized backtracking fallback. Ring mode uses backtracking with a cap and reports "could not find a ring" rather than "impossible".

### B2 [Major] Dropout re-link can break exclusion rules

"Giver of X takes X's receiver" may pair two people who are excluded from each other.

**v2:** Re-link tries the direct splice first; if it violates an exclusion, it performs a minimal swap with one other pair (two people notified instead of one). If no valid repair exists, the admin is told and can re-run assignment only if no one has acknowledged yet.

### B3 [Major] Withdrawals can make the room degenerate

Two remaining participants means a forced mutual pair; one means self-assignment.

**v2:** Withdrawal is blocked if active participants would drop below 3. The admin can cancel the room instead.

### B4 [Minor] No path for a late joiner after assignment

Common in offices ("the new hire starts Monday").

**v2:** Admin can **Add late participant** in ASSIGNED (before GIFT_DROP). The system splices them into one existing edge (A→B becomes A→L→B). Only A gets a "match changed" notice.

---

## C. Lifecycle and scheduling

### C1 [Major] Automatic vs manual transitions were unclear

v1 mixes "admin clicks", "automatically at", and "whichever first" without a full table. What happens if the join deadline passes with 2 people? If drop start arrives while still LOCKED?

**v2:** One transition table (SPEC §3.1) listing for every edge: manual trigger, automatic trigger, guard, and fallback. Key additions: auto-lock at join deadline if enough people; auto-assign at drop start if the admin forgot; admin reminders before each automatic step.

### C2 [Major] No cancel path

A room that will never happen has no exit except waiting for archive.

**v2:** New terminal state **CANCELLED**, reachable from any state before REVEALED. Everyone is notified; the room key is destroyed.

### C3 [Major] Date ordering and time zones unspecified

**v2:** All times stored UTC; the room has an IANA time zone used for display and emails. Validation enforces `join_deadline < drop_start < drop_end ≤ collection_at ≤ guess_open_at < reveal_at`.

### C4 [Major] Scheduler on serverless hosting

"Persisted jobs" needs a worker; Next.js on serverless hosting has none.

**v2:** **Deadline-driven, not job-driven.** Room state transitions are derived from timestamps stored on the room. A cron tick every minute advances any room whose deadline passed, and every request lazily runs the same check. Restarts lose nothing because there is no in-memory queue. Emails go through a transactional outbox table so they are sent exactly once (SPEC §8, ARCHITECTURE §4).

### C5 [Minor] Single admin is a single point of failure

**v2:** Optional **co-admins** with identical (blind) powers.

---

## D. Gameplay and UX

### D1 [Major] Wrong-gift pickup

Two people with similar names, or a gift picked up by mistake.

**v2:** The printable tag carries a QR/short code unique to the receiver's slot (not linked to the giver). The receiver scans it to mark "Gift collected", which confirms they took the right one.

### D2 [Major] Wishlist changes after the Santa has shopped

**v2:** When a receiver edits their wishlist during ASSIGNED, their Santa gets an in-app "Your receiver updated their wishlist" notice. Wishlists freeze at GIFT_DROP as in v1.

### D3 [Minor] Guessing for receivers whose Santa withdrew after drop

**v2:** Those receivers are marked "no Santa" and skip guessing; they see an honest message at reveal.

### D4 [Minor] Office-only rooms

**v2:** Room can restrict joins to email domains (e.g. `@company.com`).

### D5 [Minor] "Last year's pairs" exclusion needs data entry

**v2:** "Import exclusions from a previous room" pulls last year's pairs (from that room's public reveal list) for the same people.

---

## E. Engineering and operations

| #   | Gap                                      | v2 answer                                                                                                                                         |
| --- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| E1  | No concurrency control for phase changes | Room row has a `version`; transitions run in a transaction with row lock                                                                          |
| E2  | Idempotency named but not designed       | Client sends an idempotency key on mutating actions; server stores outcome                                                                        |
| E3  | No rate limiting                         | Login, join-by-code and guess endpoints are rate limited per user and IP                                                                          |
| E4  | Logs could leak pairs                    | Structured logger with a deny-list redaction; receiver IDs never logged                                                                           |
| E5  | No authorization test strategy           | Generated matrix test: every endpoint × role × phase                                                                                              |
| E6  | No data-subject rights                   | User can export their own data and delete their account (rooms after REVEALED keep their display name in the public list as "Former participant") |
| E7  | No room size limit                       | Max 200 participants per room                                                                                                                     |
| E8  | No accessibility target                  | WCAG 2.2 AA, mobile-first, works on 360 px wide screens                                                                                           |

---

## F. Open questions (need a decision)

1. ~~**Hosted Postgres provider:** Neon or Supabase?~~ **Decided (2026-12-09): Supabase**, used only as hosted Postgres through Prisma (no supabase-js, Supabase Auth or RLS). See [DATABASE.md](DATABASE.md).
2. ~~**Email provider:** Resend (recommended) or Postmark or company SMTP?~~ **Decided (2026-12-10): Gmail API with OAuth** (`EMAIL_TRANSPORT=gmail`, scope `gmail.send` only), because there is no owned domain to verify with Resend and an OAuth token cannot read the mailbox the way an app password can. Gmail SMTP (`smtp`) and Resend stay supported.
3. ~~**Hosting:** Vercel (recommended, pairs with Vercel Cron) or self-hosted Node on a VM/container?~~ **Decided (2026-12-10): Vercel** (Hobby plan).
4. **Guessing threshold:** keep 6 as the minimum for the guessing phase?
5. **Default assignment mode:** uniform derangement (recommended) or ring?
6. **Multi-tenant:** one company only, or any organization can sign up?
7. **Languages:** English only for v1?
