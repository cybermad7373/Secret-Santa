import { beforeEach, describe, expect, it, vi } from "vitest";

const sendMail = vi.fn();
const createTransport = vi.fn(() => ({ sendMail }));
vi.mock("nodemailer", () => ({ default: { createTransport } }));

const { sendEmail, resetTransportsForTests } = await import("./send");
const { parseEnv } = await import("@/server/env");

const base = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  AUTH_SECRET: "x".repeat(32),
};
const smtpEnv = parseEnv({
  ...base,
  EMAIL_TRANSPORT: "smtp",
  SMTP_USER: "santa@gmail.com",
  SMTP_PASS: "app-password",
  EMAIL_FROM: "Secret Santa <santa@gmail.com>",
});
const message = { to: "alice@example.com", subject: "Hi", text: "Body" };

beforeEach(() => {
  sendMail.mockReset();
  createTransport.mockClear();
  resetTransportsForTests();
});

describe("sendEmail via smtp", () => {
  it("sends through nodemailer with Gmail TLS settings", async () => {
    sendMail.mockResolvedValue({});
    await sendEmail(message, smtpEnv);
    expect(createTransport).toHaveBeenCalledWith({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: "santa@gmail.com", pass: "app-password" },
    });
    expect(sendMail).toHaveBeenCalledWith({
      from: "Secret Santa <santa@gmail.com>",
      to: "alice@example.com",
      subject: "Hi",
      text: "Body",
    });
  });

  it("reuses one transport across sends", async () => {
    sendMail.mockResolvedValue({});
    await sendEmail(message, smtpEnv);
    await sendEmail(message, smtpEnv);
    expect(createTransport).toHaveBeenCalledTimes(1);
  });

  it("throws a generic error that leaks neither recipient nor credentials", async () => {
    sendMail.mockRejectedValue(new Error("535 auth failed for santa@gmail.com app-password"));
    const err = await sendEmail(message, smtpEnv).catch((e: Error) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toBe("Could not send email");
  });
});

describe("sendEmail via console", () => {
  it("refuses to run in production", async () => {
    const e = parseEnv({ ...base, NODE_ENV: "production" });
    await expect(sendEmail(message, e)).rejects.toThrow(/not allowed in production/);
  });
});
