# Runbook: sign-in emails stopped (Gmail token expired)

Follow this when sign-in link emails stop arriving, most likely about 7 days after the Gmail refresh token was created. It takes about 10 minutes.

## Why this happens

The app sends email through Gmail using a refresh token (`GMAIL_REFRESH_TOKEN`) that the sender Gmail account granted. While the Google Cloud project is in **Testing** mode, Google cancels these tokens after 7 days. The lasting fix is to move the project to **In production** (Part 2), then get one new token (Part 3). After that, the token does not expire on a timer.

## What you need

- The **sender Gmail account** (the address in `EMAIL_FROM`) and its password.
- Access to the **Google Cloud project** that holds the "Continue with Google" OAuth client.
- Access to the **Vercel project** `secret-santa`.
- The OAuth **client ID** and **client secret**: the values of `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` in your local `.env`. Vercel does not show Sensitive values again, and Google only shows a client secret when it is created. If you no longer have the secret, see "Lost the client secret" at the end.

## Part 1: Confirm it is the token

1. Open Vercel → project **secret-santa** → **Logs**.
2. Search for `email send failed`.
3. Look at the `reason` on the newest entries:
   - `invalid_grant`: the token expired or was cancelled. **Continue with Part 2.**
   - Anything else: this runbook is not the fix. See the reasons table in [DEPLOY.md](DEPLOY.md#email-gmail-api).

You can also tell from the app: "Send link" on the login page fails, but "Continue with Google" still works.

## Part 2: Stop it happening again

1. Open https://console.cloud.google.com and select the project with the OAuth client.
2. In the left menu open **Google Auth Platform** (older name: **APIs & Services → OAuth consent screen**) → **Audience**.
3. Read **Publishing status**:
   - **Testing**: click **Publish app**, then **Confirm**. The status changes to **In production**.
   - **In production**: nothing to do. Something else cancelled the token: the sender's password changed, its access to the app was removed, or the token went unused for 6 months. Continue anyway; the steps below fix all of these.
4. Check the Gmail API is still on: **APIs & Services** → **Library** → search **Gmail API**. It should say **API Enabled**. If it shows **Enable**, click it.
5. Check the playground can redirect: **Google Auth Platform** → **Clients** → open the web client → **Authorized redirect URIs** must include:
   ```
   https://developers.google.com/oauthplayground
   ```
   If it is missing, click **Add URI**, paste it, and click **Save**.

## Part 3: Get a new refresh token

1. Open a **private (incognito) browser window**, so you do not sign in with your personal Google account by mistake.
2. Go to https://developers.google.com/oauthplayground.
3. Click the **gear icon** (top right):
   1. Tick **Use your own OAuth credentials**.
   2. **OAuth Client ID**: paste the value of `AUTH_GOOGLE_ID`.
   3. **OAuth Client secret**: paste the value of `AUTH_GOOGLE_SECRET`.
   4. Close the panel.
4. In the left panel (**Step 1**), scroll to the bottom. In **Input your own scopes**, type exactly:
   ```
   https://www.googleapis.com/auth/gmail.send
   ```
   Do not tick anything in the list above it.
5. Click **Authorize APIs**.
6. Sign in with the **sender Gmail account**. It must be the same address as in `EMAIL_FROM`.
7. If Google says **"Google hasn't verified this app"**, click **Advanced** → **Go to … (unsafe)**. This is our own app; only the sender account sees this screen.
8. Allow **Send email on your behalf** and click **Continue**. You return to the playground.
9. Under **Step 2**, click **Exchange authorization code for tokens**.
10. Check the response on the right:
    - `"scope": "https://www.googleapis.com/auth/gmail.send"` is present.
    - A `"refresh_token"` is present.
    - There is **no** `"refresh_token_expires_in"`. **If there is, stop:** the project is still in Testing and this token will also die in 7 days. Go back to Part 2, step 3, then start Part 3 again.
11. Copy **only** the `refresh_token` value (it starts with `1//`). Ignore `access_token`.
12. Close the private window.

Never paste the token into chat, issues, commits or screenshots.

## Part 4: Put the new token in place

1. **Vercel:** project **secret-santa** → **Settings** → **Environment Variables** → find `GMAIL_REFRESH_TOKEN` → **⋯** → **Edit** → paste the new token → keep **Production** ticked and **Sensitive** on → **Save**.
2. **Redeploy** (saved variables only apply to new deployments): **Deployments** → the newest **Production** deployment → **⋯** → **Redeploy** → **Redeploy**. Wait until it shows **Ready**.
3. **Local `.env`** (if you run the app locally): replace the value of `GMAIL_REFRESH_TOKEN` with the new token and save. `npm run dev` picks it up without a restart.

## Part 5: Test

1. Open https://secret-santa-gray-mu.vercel.app/login.
2. Enter an email address you can read and click **Send link**.
3. You should land on **"Check your email"**, and the email should arrive within a minute. Check spam too; if it is there, mark it **Not spam**.
4. In Vercel → **Logs**, there should be no new `email send failed`.

If it still fails, read the `reason` in the logs and use the table in [DEPLOY.md](DEPLOY.md#email-gmail-api).

## Part 6: Clean up (optional)

- Remove `https://developers.google.com/oauthplayground` from the OAuth client's redirect URIs. The new token keeps working without it; add it back before the next renewal.
- The old token is already dead; nothing to revoke.

## Done checklist

- [ ] Publishing status is **In production**
- [ ] The token response had **no** `refresh_token_expires_in`
- [ ] `GMAIL_REFRESH_TOKEN` updated in Vercel (Production, Sensitive)
- [ ] Production redeployed and **Ready**
- [ ] Local `.env` updated
- [ ] A test sign-in email arrived

## Lost the client secret

If you do not have `AUTH_GOOGLE_SECRET`:

1. Google Cloud → **Google Auth Platform** → **Clients** → open the web client → **Add secret**. Copy the new secret straight away; Google will not show it again.
2. Put it in Vercel (`AUTH_GOOGLE_SECRET`, Production, Sensitive) and in your local `.env`.
3. Use it in Part 3, step 3, and finish this runbook. The redeploy in Part 4 applies both new values.
4. After the test in Part 5 passes, go back to the client, **disable** the old secret, then **delete** it.
