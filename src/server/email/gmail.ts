import "server-only";
import nodemailer from "nodemailer";
import type { Env } from "@/server/env";
import type { EmailMessage } from "./send";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SEND_URL = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";
/** Refresh this long before Google's stated expiry. */
const EXPIRY_MARGIN_MS = 60_000;

/** Failure with a log-safe reason (an OAuth error code or HTTP status, never a secret). */
export class GmailSendError extends Error {
  constructor(readonly reason: string) {
    super("Gmail send failed");
  }
}

let cachedToken: { value: string; expiresAt: number } | undefined;

// Builds the RFC 5322 message only; nodemailer encodes headers, so CR/LF in
// the subject or address cannot inject extra headers.
const composer = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "unix" });

export function resetGmailForTests(): void {
  cachedToken = undefined;
}

async function accessToken(e: Env): Promise<string> {
  if (cachedToken && cachedToken.expiresAt - EXPIRY_MARGIN_MS > Date.now()) return cachedToken.value;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: e.AUTH_GOOGLE_ID ?? "",
      client_secret: e.AUTH_GOOGLE_SECRET ?? "",
      refresh_token: e.GMAIL_REFRESH_TOKEN ?? "",
      grant_type: "refresh_token",
    }).toString(),
  });
  const body = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
  };
  if (!res.ok || !body.access_token) {
    // e.g. "invalid_grant": the refresh token was revoked or expired.
    throw new GmailSendError(typeof body.error === "string" ? body.error : `token_http_${res.status}`);
  }
  cachedToken = { value: body.access_token, expiresAt: Date.now() + (body.expires_in ?? 0) * 1000 };
  return cachedToken.value;
}

/** Sends one message through the Gmail API as the account that granted the refresh token. */
export async function sendViaGmail(msg: EmailMessage, e: Env): Promise<void> {
  const token = await accessToken(e);
  const built = await composer.sendMail({
    from: e.EMAIL_FROM,
    to: msg.to,
    subject: msg.subject,
    text: msg.text,
  });
  const raw = Buffer.from(built.message as Buffer).toString("base64url");

  const res = await fetch(SEND_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw }),
  });
  if (!res.ok) {
    if (res.status === 401) cachedToken = undefined;
    throw new GmailSendError(`send_http_${res.status}`);
  }
}
