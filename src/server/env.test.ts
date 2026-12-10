import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

const base = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  AUTH_SECRET: "x".repeat(32),
};

describe("parseEnv email transport", () => {
  it("defaults to the console transport", () => {
    expect(parseEnv(base).EMAIL_TRANSPORT).toBe("console");
  });

  it("requires RESEND_API_KEY for resend", () => {
    expect(() => parseEnv({ ...base, EMAIL_TRANSPORT: "resend" })).toThrow(/RESEND_API_KEY/);
  });

  it("requires SMTP_USER and SMTP_PASS for smtp", () => {
    expect(() => parseEnv({ ...base, EMAIL_TRANSPORT: "smtp" })).toThrow(/SMTP_USER, SMTP_PASS/);
    expect(() => parseEnv({ ...base, EMAIL_TRANSPORT: "smtp", SMTP_USER: "a@gmail.com" })).toThrow(
      /SMTP_PASS/,
    );
  });

  it("defaults smtp to Gmail over implicit TLS", () => {
    const e = parseEnv({ ...base, EMAIL_TRANSPORT: "smtp", SMTP_USER: "a@gmail.com", SMTP_PASS: "pw" });
    expect(e.SMTP_HOST).toBe("smtp.gmail.com");
    expect(e.SMTP_PORT).toBe(465);
  });

  it("requires the Google client and a refresh token for gmail", () => {
    expect(() => parseEnv({ ...base, EMAIL_TRANSPORT: "gmail", AUTH_GOOGLE_ID: "id" })).toThrow(
      /AUTH_GOOGLE_SECRET, GMAIL_REFRESH_TOKEN/,
    );
    const e = parseEnv({
      ...base,
      EMAIL_TRANSPORT: "gmail",
      AUTH_GOOGLE_ID: "id",
      AUTH_GOOGLE_SECRET: "secret",
      GMAIL_REFRESH_TOKEN: "refresh",
    });
    expect(e.EMAIL_TRANSPORT).toBe("gmail");
  });

  it("treats empty values as unset", () => {
    expect(() => parseEnv({ ...base, EMAIL_TRANSPORT: "smtp", SMTP_USER: "", SMTP_PASS: "" })).toThrow(
      /SMTP_USER/,
    );
  });

  it("never puts secret values in the error message", () => {
    const secret = "super-secret-value";
    expect(() => parseEnv({ ...base, AUTH_SECRET: secret })).toThrow(
      expect.objectContaining({ message: expect.not.stringContaining(secret) }),
    );
  });
});

describe("parseEnv master key", () => {
  it("accepts a 32-byte base64 key", () => {
    const key = Buffer.alloc(32, 7).toString("base64");
    expect(parseEnv({ ...base, MASTER_KEY_V1: key }).MASTER_KEY_V1).toBe(key);
  });

  it("rejects a key of the wrong length without echoing it", () => {
    const key = Buffer.alloc(16, 7).toString("base64");
    expect(() => parseEnv({ ...base, MASTER_KEY_V1: key })).toThrow(/MASTER_KEY_V1/);
    expect(() => parseEnv({ ...base, MASTER_KEY_V1: key })).not.toThrow(new RegExp(key.slice(0, 8)));
  });
});
