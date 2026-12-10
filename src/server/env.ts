import "server-only";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.url(),
  DIRECT_URL: z.url().optional(),

  AUTH_SECRET: z.string().min(32),
  AUTH_URL: z.url().optional(),
  AUTH_GOOGLE_ID: z.string().optional(),
  AUTH_GOOGLE_SECRET: z.string().optional(),
  AUTH_MICROSOFT_ENTRA_ID_ID: z.string().optional(),
  AUTH_MICROSOFT_ENTRA_ID_SECRET: z.string().optional(),
  AUTH_MICROSOFT_ENTRA_ID_ISSUER: z.url().optional(),

  EMAIL_TRANSPORT: z.enum(["console", "gmail", "smtp", "resend"]).default("console"),
  EMAIL_FROM: z.string().default("Secret Santa <santa@example.com>"),
  RESEND_API_KEY: z.string().optional(),
  // SMTP defaults target Gmail with an app password (implicit TLS on 465).
  SMTP_HOST: z.string().default("smtp.gmail.com"),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  // Gmail API with OAuth (scope gmail.send only). Uses the AUTH_GOOGLE_* client;
  // the refresh token is granted once by the sender account.
  GMAIL_REFRESH_TOKEN: z.string().optional(),

  CRON_SECRET: z.string().optional(),

  // Wraps the per-room encryption keys (ARCHITECTURE §5): 32 random bytes, base64.
  // Required in production; development falls back to a key derived from AUTH_SECRET.
  MASTER_KEY_V1: z
    .string()
    .refine((v) => Buffer.from(v, "base64").length === 32, "must be 32 bytes, base64")
    .optional(),

  // Set by the Vercel platform (not by requests); used for email link origins
  // when AUTH_URL is not set.
  VERCEL_ENV: z.enum(["production", "preview", "development"]).optional(),
  VERCEL_URL: z.string().optional(),
  VERCEL_PROJECT_PRODUCTION_URL: z.string().optional(),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

/** Validates a raw environment. Errors name variables, never values. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  // `KEY=` in .env yields "", which means "not set".
  const raw = Object.fromEntries(Object.entries(source).filter(([, v]) => v !== undefined && v !== ""));
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const names = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Invalid or missing environment variables: ${names}`);
  }
  const e = parsed.data;
  if (e.EMAIL_TRANSPORT === "resend" && !e.RESEND_API_KEY) {
    throw new Error("EMAIL_TRANSPORT=resend requires RESEND_API_KEY");
  }
  const required = {
    smtp: ["SMTP_USER", "SMTP_PASS"],
    gmail: ["AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET", "GMAIL_REFRESH_TOKEN"],
  } as const;
  if (e.EMAIL_TRANSPORT === "smtp" || e.EMAIL_TRANSPORT === "gmail") {
    const missing = required[e.EMAIL_TRANSPORT].filter((k) => !e[k]);
    if (missing.length)
      throw new Error(`EMAIL_TRANSPORT=${e.EMAIL_TRANSPORT} requires ${missing.join(", ")}`);
  }
  return e;
}

/** Parsed environment. Validated on first use so builds without secrets still work. */
export function env(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
