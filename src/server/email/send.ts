import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { env, type Env } from "@/server/env";
import { log } from "@/server/log";
import { GmailSendError, resetGmailForTests, sendViaGmail } from "./gmail";

export type EmailMessage = { to: string; subject: string; text: string };

let smtp: Transporter | undefined;

function smtpTransport(e: Env): Transporter {
  smtp ??= nodemailer.createTransport({
    host: e.SMTP_HOST,
    port: e.SMTP_PORT,
    // 465 is implicit TLS; 587 upgrades with STARTTLS.
    secure: e.SMTP_PORT === 465,
    auth: { user: e.SMTP_USER, pass: e.SMTP_PASS },
  });
  return smtp;
}

/** Test hook: drop cached connections and tokens. */
export function resetTransportsForTests(): void {
  smtp = undefined;
  resetGmailForTests();
}

/**
 * Sends one email through the configured transport.
 * Never logs the recipient, the body or provider error text (it can echo
 * addresses or credentials); callers get a generic error.
 */
export async function sendEmail(msg: EmailMessage, e: Env = env()): Promise<void> {
  const { to, subject, text } = msg;

  if (e.EMAIL_TRANSPORT === "console") {
    if (e.NODE_ENV === "production") throw new Error("Console email transport is not allowed in production");
    // Development only: print the email so links can be clicked.
    console.info(`\n[email:console] to=${to} subject="${subject}"\n${text}\n`);
    return;
  }

  if (e.EMAIL_TRANSPORT === "gmail") {
    try {
      await sendViaGmail(msg, e);
    } catch (err) {
      const reason = err instanceof GmailSendError ? err.reason : "network";
      log.error({ transport: "gmail", reason }, "email send failed");
      throw new Error("Could not send email");
    }
    return;
  }

  if (e.EMAIL_TRANSPORT === "smtp") {
    try {
      await smtpTransport(e).sendMail({ from: e.EMAIL_FROM, to, subject, text });
    } catch (err) {
      const code = (err as { code?: unknown }).code;
      log.error(
        { transport: "smtp", code: typeof code === "string" ? code : undefined },
        "email send failed",
      );
      throw new Error("Could not send email");
    }
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${e.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: e.EMAIL_FROM, to, subject, text }),
  });
  if (!res.ok) {
    log.error({ transport: "resend", status: res.status }, "email send failed");
    throw new Error("Could not send email");
  }
}
