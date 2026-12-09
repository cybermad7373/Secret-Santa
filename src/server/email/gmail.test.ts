import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseEnv } from "@/server/env";
import { resetTransportsForTests, sendEmail } from "./send";

const gmailEnv = parseEnv({
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  AUTH_SECRET: "x".repeat(32),
  EMAIL_TRANSPORT: "gmail",
  EMAIL_FROM: "Secret Santa <santa@gmail.com>",
  AUTH_GOOGLE_ID: "client-id",
  AUTH_GOOGLE_SECRET: "client-secret",
  GMAIL_REFRESH_TOKEN: "refresh-token",
});
const message = { to: "alice@example.com", subject: "Your sign-in link", text: "Hello\nhttps://x.test/a" };

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SEND_URL = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  resetTransportsForTests();
});
afterEach(() => vi.unstubAllGlobals());

function okResponses() {
  fetchMock.mockImplementation(async (url) =>
    String(url) === TOKEN_URL ? json({ access_token: "access-1", expires_in: 3599 }) : json({ id: "m1" }),
  );
}

describe("sendEmail via gmail (OAuth)", () => {
  it("exchanges the refresh token, then sends a raw MIME message", async () => {
    okResponses();
    await sendEmail(message, gmailEnv);

    const [tokenCall, sendCall] = fetchMock.mock.calls;
    expect(String(tokenCall![0])).toBe(TOKEN_URL);
    const form = new URLSearchParams(String(tokenCall![1]!.body));
    expect(Object.fromEntries(form)).toEqual({
      client_id: "client-id",
      client_secret: "client-secret",
      refresh_token: "refresh-token",
      grant_type: "refresh_token",
    });

    expect(String(sendCall![0])).toBe(SEND_URL);
    const init = sendCall![1]!;
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer access-1");
    const { raw } = JSON.parse(String(init.body)) as { raw: string };
    expect(raw).not.toMatch(/[+/=]/); // base64url, unpadded
    const mime = Buffer.from(raw, "base64url").toString("utf8");
    expect(mime).toMatch(/^From: Secret Santa <santa@gmail.com>$/m);
    expect(mime).toMatch(/^To: alice@example.com$/m);
    expect(mime).toMatch(/^Subject: Your sign-in link$/m);
    expect(mime).toContain("https://x.test/a");
  });

  it("reuses the access token until it is about to expire", async () => {
    okResponses();
    await sendEmail(message, gmailEnv);
    await sendEmail(message, gmailEnv);
    const tokenCalls = fetchMock.mock.calls.filter(([u]) => String(u) === TOKEN_URL);
    expect(tokenCalls).toHaveLength(1);
  });

  it("fails with a generic error when the refresh token is revoked", async () => {
    fetchMock.mockResolvedValue(json({ error: "invalid_grant" }, 400));
    await expect(sendEmail(message, gmailEnv)).rejects.toThrow(/^Could not send email$/);
  });

  it("drops the cached token when Gmail rejects it", async () => {
    okResponses();
    await sendEmail(message, gmailEnv);
    fetchMock.mockImplementation(async (url) =>
      String(url) === TOKEN_URL ? json({ access_token: "access-2", expires_in: 3599 }) : json({}, 401),
    );
    await expect(sendEmail(message, gmailEnv)).rejects.toThrow(/^Could not send email$/);
    okResponses();
    await sendEmail(message, gmailEnv);
    const tokenCalls = fetchMock.mock.calls.filter(([u]) => String(u) === TOKEN_URL);
    expect(tokenCalls).toHaveLength(2);
  });

  it("rejects header injection in the subject", async () => {
    okResponses();
    await sendEmail({ ...message, subject: "Hi\r\nBcc: evil@example.com" }, gmailEnv);
    const { raw } = JSON.parse(String(fetchMock.mock.calls[1]![1]!.body)) as { raw: string };
    const mime = Buffer.from(raw, "base64url").toString("utf8");
    expect(mime).not.toMatch(/^Bcc:/m);
  });
});
