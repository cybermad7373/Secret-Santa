# Deploy

## Environments

| Env        | Database                            | Email                     | Cron                                   |
| ---------- | ----------------------------------- | ------------------------- | -------------------------------------- |
| Local      | Supabase project (dev)              | `EMAIL_TRANSPORT=console` | `npm run tick` / manual call (from M1) |
| Preview    | Separate Supabase project or branch | console                   | Manual tick endpoint                   |
| Production | Production Supabase project         | `EMAIL_TRANSPORT=gmail`   | Vercel Cron, every minute              |

## Env vars

See `.env.example`. Set per environment in Vercel (`vercel env add`), pull locally with `vercel env pull .env`.
Secrets (`AUTH_SECRET`, `AUTH_GOOGLE_SECRET`, `GMAIL_REFRESH_TOKEN`, `MASTER_KEY_*`, `RESEND_API_KEY`, `CRON_SECRET`, DB URLs) are server-only: never `NEXT_PUBLIC_`, never logged.

## OAuth redirect URLs

- Google: `https://<host>/api/auth/callback/google`
- Microsoft Entra ID: `https://<host>/api/auth/callback/microsoft-entra-id`
- Local: same paths on `http://localhost:3000`.

## Release steps

1. `npm run db:deploy` against the target database (migrations go before code).
2. Push to the production branch (`master`); Vercel builds and deploys.
3. Smoke test: `GET /api/health` returns `{"status":"ok"}`, then sign in.

## Email (Gmail API)

Production sends email through the Gmail API (`EMAIL_TRANSPORT=gmail`). Three values make it work:

- `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`: the same Google OAuth client used for "Continue with Google".
- `GMAIL_REFRESH_TOKEN`: a long-lived token that the sender Gmail account (the address in `EMAIL_FROM`) grants once. It only allows sending mail (`gmail.send`); it cannot read the mailbox.

The app trades the refresh token for a short-lived access token on its own; you only ever handle the refresh token.

### One-time Google Cloud setup

Do this once per Google Cloud project. Later renewals can skip it, but check step 3 every time.

1. Open https://console.cloud.google.com and select the project that holds the "Continue with Google" OAuth client.
2. **Enable the Gmail API:** APIs & Services → **Library** → search "Gmail API" → open it → **Enable**.
3. **Publish the app:** Google Auth Platform (OAuth consent screen) → **Audience**. Publishing status must say **In production**. If it says **Testing**, click **Publish app** → **Confirm**. In Testing, every refresh token expires after 7 days.
4. **Allow the OAuth Playground:** Google Auth Platform → **Clients** → open the web client → under **Authorized redirect URIs** add `https://developers.google.com/oauthplayground` → **Save**.
5. Do **not** add `gmail.send` under **Data Access**. The sender account grants it at runtime; listing it would make the normal sign-in consent screen ask for more than it needs.

### Getting a refresh token

Use this for the first token and for every renewal. You need the sender Gmail account's password, and the client ID and secret (the values of `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`). It takes about 5 minutes.

1. **Use a private browser window** so you are not signed in to your personal Google account by mistake.
2. **Open the playground:** go to https://developers.google.com/oauthplayground.
3. **Enter the app's credentials:**
   1. Click the **gear icon** (top right).
   2. Tick **Use your own OAuth credentials**.
   3. Paste the **OAuth Client ID** (`AUTH_GOOGLE_ID`) and **OAuth Client secret** (`AUTH_GOOGLE_SECRET`).
   4. Leave the other settings as they are and close the panel.
4. **Choose the scope:** in the left panel, under **Step 1**, scroll to the bottom. In the box **Input your own scopes**, type exactly:
   ```
   https://www.googleapis.com/auth/gmail.send
   ```
   Do not tick anything in the list above it.
5. **Authorize:** click **Authorize APIs**.
6. **Sign in as the sender:** choose or sign in to the **sender Gmail account** (the address in `EMAIL_FROM`). Signing in with any other account produces a token that sends from that account, and Gmail will rewrite or reject the From address.
7. **Get past the warning:** Google shows "Google hasn't verified this app". Click **Advanced** → **Go to … (unsafe)**. This is expected: it is our own app and only the sender account ever sees this screen.
8. **Allow sending:** on the consent screen, allow **Send email on your behalf** and click **Continue**. You return to the playground with an authorization code filled in under **Step 2**.
9. **Exchange the code:** under **Step 2**, click **Exchange authorization code for tokens**. The response appears on the right.
10. **Check the response** before copying anything:
    - `scope` is `https://www.googleapis.com/auth/gmail.send`.
    - There is a `refresh_token` field.
    - There is **no** `refresh_token_expires_in` field. If there is, the project is still in Testing: do step 3 of the one-time setup, then start again from step 2 here.
11. **Copy only the `refresh_token` value** (it starts with `1//`). Ignore `access_token`: it expires within an hour and the app fetches its own. Never paste the token into chat, issues, commits or screenshots.
12. **Close the private window.** The playground keeps nothing once it is closed.

Then install it (next section).

### Installing a new token

1. **Vercel:** Project → **Settings** → **Environment Variables** → `GMAIL_REFRESH_TOKEN` → **Edit** (or **Add** the first time) → paste the token → environment **Production**, mark **Sensitive** → **Save**.
2. **Redeploy:** environment variable changes only apply to new deployments. **Deployments** → latest production deployment → **⋯** → **Redeploy**.
3. **Local:** put the same value in `.env` as `GMAIL_REFRESH_TOKEN=...` if you send email locally. `next dev` reloads `.env` on its own.
4. **Test:** open `/login` on the production site, request a sign-in link for an address you can read, and check that it arrives (look in spam too). Vercel logs (Project → **Logs**) should show no `email send failed`.
5. **Optional clean-up:** remove the playground redirect URI from the OAuth client. Tokens already issued keep working without it; add it back before the next renewal.

Getting a new token does not cancel the old one. To cancel old tokens, see "If a token or secret leaks" below.

### When the token stops working

Step-by-step runbook: [GMAIL-TOKEN-EXPIRED.md](GMAIL-TOKEN-EXPIRED.md).

**Symptoms**

- Users get an error after "Send link" on the login page; "Continue with Google" still works.
- Vercel logs show `email send failed` with `transport: "gmail"` and a `reason`:

| `reason`                     | Meaning                                                                                     | Fix                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `invalid_grant`              | The refresh token expired or was revoked                                                    | Get a new token, then install it                                      |
| `invalid_client`             | `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` are wrong (e.g. the secret was replaced or deleted) | Fix the client values in Vercel; "Continue with Google" is broken too |
| `send_http_403`              | The Gmail API is disabled, or the token lacks `gmail.send`                                  | One-time setup step 2, then get a new token                           |
| `send_http_429`              | Gmail sending limit reached (about 500 messages a day for a normal Gmail account)           | Wait until the next day                                               |
| `network` / `token_http_5xx` | Google was unreachable                                                                      | Usually temporary; retry                                              |

**Why a token stops working**

- The project is in **Testing** (tokens last 7 days). Publish it (one-time setup step 3).
- The sender account's password was changed, or its access to the app was removed.
- The token was not used for 6 months.

**Fix:** check one-time setup steps 3 and 4, then follow "Getting a refresh token" and "Installing a new token".

### If a token or secret leaks

1. **Revoke the token:** sign in as the sender account → https://myaccount.google.com/connections (Security → Third-party apps & services) → the app → **Delete all connections**. Every refresh token for that account stops working at once.
2. **If the client secret leaked too:** Google Auth Platform → **Clients** → the web client → **Add secret**. Put the new secret in `AUTH_GOOGLE_SECRET` in Vercel and `.env`, redeploy, then **disable** and **delete** the old secret.
3. Get a new refresh token and install it (sections above).
