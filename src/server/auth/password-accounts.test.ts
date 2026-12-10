import { beforeEach, describe, expect, it, vi } from "vitest";

/* In-memory stand-in for the few Prisma calls the service makes. */
type User = {
  id: string;
  email: string;
  name: string | null;
  emailVerified: Date | null;
  deletedAt: Date | null;
};
type Token = {
  tokenHash: string;
  purpose: string;
  email: string;
  name: string | null;
  passwordHash: string | null;
  nonceHash: string;
  expires: Date;
};

const db = vi.hoisted(() => ({
  users: [] as User[],
  creds: new Map<string, string>(),
  sessions: [] as { userId: string }[],
  tokens: [] as Token[],
}));

vi.mock("@/server/db/client", () => {
  const withCred = (u: User | undefined) =>
    u
      ? { ...u, passwordCredential: db.creds.has(u.id) ? { userId: u.id, hash: db.creds.get(u.id)! } : null }
      : null;
  const matches = (t: Token, where: Record<string, unknown>): boolean => {
    if (Array.isArray(where.OR)) return where.OR.some((w) => matches(t, w));
    if (where.tokenHash && t.tokenHash !== where.tokenHash) return false;
    if (where.email && t.email !== where.email) return false;
    if (where.purpose && t.purpose !== where.purpose) return false;
    const exp = where.expires as { lt?: Date } | undefined;
    if (exp?.lt && !(t.expires < exp.lt)) return false;
    return true;
  };
  const prisma = {
    user: {
      findUnique: async ({ where }: { where: { email: string } }) =>
        withCred(db.users.find((u) => u.email === where.email)),
      create: async ({ data }: { data: Partial<User> & { email: string } }) => {
        if (db.users.some((u) => u.email === data.email))
          throw Object.assign(new Error("dup"), { code: "P2002" });
        const u: User = {
          id: `u${db.users.length + 1}`,
          name: null,
          emailVerified: null,
          deletedAt: null,
          ...data,
        };
        db.users.push(u);
        return u;
      },
      update: async ({ where, data }: { where: { id: string }; data: Partial<User> }) => {
        const u = db.users.find((x) => x.id === where.id)!;
        Object.assign(u, data);
        return u;
      },
    },
    passwordCredential: {
      create: async ({ data }: { data: { userId: string; hash: string } }) => {
        if (db.creds.has(data.userId)) throw Object.assign(new Error("dup"), { code: "P2002" });
        db.creds.set(data.userId, data.hash);
      },
      update: async ({ where, data }: { where: { userId: string }; data: { hash: string } }) => {
        db.creds.set(where.userId, data.hash);
      },
      upsert: async ({ where, update }: { where: { userId: string }; update: { hash: string } }) => {
        db.creds.set(where.userId, update.hash);
      },
    },
    session: {
      deleteMany: async ({ where }: { where: { userId: string } }) => {
        db.sessions = db.sessions.filter((s) => s.userId !== where.userId);
      },
    },
    authToken: {
      findUnique: async ({ where }: { where: { tokenHash: string } }) =>
        db.tokens.find((t) => t.tokenHash === where.tokenHash) ?? null,
      create: async ({ data }: { data: Token }) => {
        db.tokens.push({ ...data, name: data.name ?? null, passwordHash: data.passwordHash ?? null });
      },
      deleteMany: async ({ where }: { where: Record<string, unknown> }) => {
        const before = db.tokens.length;
        db.tokens = db.tokens.filter((t) => !matches(t, where));
        return { count: before - db.tokens.length };
      },
    },
    $transaction: async (arg: unknown) =>
      typeof arg === "function" ? arg(prisma) : Promise.all(arg as Promise<unknown>[]),
  };
  return { prisma };
});

const mail = vi.hoisted(() => ({
  sendSignupConfirmEmail: vi.fn<(to: string, url: string) => Promise<void>>(async () => {}),
  sendAlreadyRegisteredEmail: vi.fn<(to: string, url: string) => Promise<void>>(async () => {}),
  sendPasswordResetEmail: vi.fn<(to: string, url: string) => Promise<void>>(async () => {}),
  sendNoPasswordEmail: vi.fn<(to: string, url: string) => Promise<void>>(async () => {}),
  sendPasswordChangedEmail: vi.fn<(to: string, url: string) => Promise<void>>(async () => {}),
}));
vi.mock("@/server/email/account-emails", () => mail);

const {
  completePasswordReset,
  confirmSignup,
  linkIsValid,
  passwordSignIn,
  requestPasswordReset,
  requestSignup,
} = await import("./password-accounts");

const ORIGIN = "https://santa.test";
const PW = "tinsel-otter-marmalade";
const NONCE = "browser-nonce-A";

function tokenFrom(url: string): string {
  return new URL(url).searchParams.get("token")!;
}

async function signUp(email = "priya@example.com", nonce = NONCE, next = "/"): Promise<string> {
  mail.sendSignupConfirmEmail.mockClear();
  const job = await requestSignup({ name: "Priya", email, password: PW }, nonce, ORIGIN, next);
  await job();
  return mail.sendSignupConfirmEmail.mock.calls[0]![1];
}

function ssoUser(email: string): User {
  const u: User = { id: `sso-${email}`, email, name: "SSO", emailVerified: new Date(), deletedAt: null };
  db.users.push(u);
  return u;
}

beforeEach(() => {
  db.users = [];
  db.creds = new Map();
  db.sessions = [];
  db.tokens = [];
  Object.values(mail).forEach((m) => m.mockClear());
});

describe("sign-up", () => {
  it("creates no user until the link is confirmed, and stores only hashes", async () => {
    const url = await signUp();
    expect(url).toMatch(/^https:\/\/santa\.test\/login\/verify\?token=[A-Za-z0-9_-]{43}$/);
    expect(db.users).toHaveLength(0);
    const row = db.tokens[0]!;
    expect(row.tokenHash).not.toBe(tokenFrom(url));
    expect(row.nonceHash).not.toBe(NONCE);
    expect(row.passwordHash).toMatch(/^scrypt\$/);
    expect(JSON.stringify(row)).not.toContain(PW);
  });

  it("carries a safe return path in the link", async () => {
    const url = await signUp("priya@example.com", NONCE, "/join/abc");
    expect(new URL(url).searchParams.get("next")).toBe("/join/abc");
  });

  it("confirms in the same browser: verified user with password, then signs in", async () => {
    const url = await signUp();
    const userId = await confirmSignup(tokenFrom(url), NONCE);
    expect(userId).toBeTruthy();
    expect(db.users[0]).toMatchObject({ email: "priya@example.com", name: "Priya" });
    expect(db.users[0]!.emailVerified).toBeInstanceOf(Date);
    expect(await passwordSignIn("priya@example.com", PW)).toBe(userId);
  });

  it("refuses a link opened in another browser and does not use it up", async () => {
    const token = tokenFrom(await signUp());
    expect(await confirmSignup(token, "other-browser")).toBeNull();
    expect(await confirmSignup(token, undefined)).toBeNull();
    expect(await confirmSignup(token, NONCE)).toBeTruthy();
  });

  it("links work once", async () => {
    const token = tokenFrom(await signUp());
    expect(await confirmSignup(token, NONCE)).toBeTruthy();
    expect(await confirmSignup(token, NONCE)).toBeNull();
  });

  it("refuses expired links", async () => {
    const token = tokenFrom(await signUp());
    db.tokens[0]!.expires = new Date(Date.now() - 1000);
    expect(await linkIsValid("SIGNUP", token, NONCE)).toBe(false);
    expect(await confirmSignup(token, NONCE)).toBeNull();
  });

  it("a newer sign-up request replaces the older link", async () => {
    const first = tokenFrom(await signUp());
    const second = tokenFrom(await signUp());
    expect(await confirmSignup(first, NONCE)).toBeNull();
    expect(await confirmSignup(second, NONCE)).toBeTruthy();
  });

  it("an email that already has a password gets a notice, not a link", async () => {
    await confirmSignup(tokenFrom(await signUp()), NONCE);
    mail.sendSignupConfirmEmail.mockClear();
    const job = await requestSignup({ name: "X", email: "priya@example.com", password: PW }, NONCE, ORIGIN);
    await job();
    expect(mail.sendSignupConfirmEmail).not.toHaveBeenCalled();
    expect(mail.sendAlreadyRegisteredEmail).toHaveBeenCalledWith("priya@example.com", `${ORIGIN}/login`);
    expect(db.tokens).toHaveLength(0);
  });

  it("adds a password to an existing Google account without creating a second user", async () => {
    const u = ssoUser("sam@example.com");
    const userId = await confirmSignup(tokenFrom(await signUp("sam@example.com")), NONCE);
    expect(userId).toBe(u.id);
    expect(db.users).toHaveLength(1);
    expect(u.name).toBe("SSO");
  });

  it("does nothing for deleted accounts", async () => {
    ssoUser("gone@example.com").deletedAt = new Date();
    const job = await requestSignup({ name: "X", email: "gone@example.com", password: PW }, NONCE, ORIGIN);
    await job();
    expect(mail.sendSignupConfirmEmail).not.toHaveBeenCalled();
    expect(db.tokens).toHaveLength(0);
  });
});

describe("password sign-in", () => {
  beforeEach(async () => {
    await confirmSignup(tokenFrom(await signUp()), NONCE);
  });

  it("rejects a wrong password", async () => {
    expect(await passwordSignIn("priya@example.com", PW + "x")).toBeNull();
  });

  it("rejects unknown emails and accounts without a password", async () => {
    ssoUser("sam@example.com");
    expect(await passwordSignIn("nobody@example.com", PW)).toBeNull();
    expect(await passwordSignIn("sam@example.com", PW)).toBeNull();
  });

  it("rejects deleted accounts even with the right password", async () => {
    db.users[0]!.deletedAt = new Date();
    expect(await passwordSignIn("priya@example.com", PW)).toBeNull();
  });
});

describe("password reset", () => {
  const NEW_PW = "reindeer-velvet-compass";

  async function requestReset(email: string, nonce = NONCE): Promise<string | undefined> {
    const job = await requestPasswordReset(email, nonce, ORIGIN);
    await job();
    return mail.sendPasswordResetEmail.mock.calls.at(-1)?.[1];
  }

  it("sends nothing for unknown emails", async () => {
    expect(await requestReset("nobody@example.com")).toBeUndefined();
    expect(mail.sendNoPasswordEmail).not.toHaveBeenCalled();
    expect(db.tokens).toHaveLength(0);
  });

  it("tells password-less accounts how they sign in, without a link", async () => {
    ssoUser("sam@example.com");
    expect(await requestReset("sam@example.com")).toBeUndefined();
    expect(mail.sendNoPasswordEmail).toHaveBeenCalledWith("sam@example.com", `${ORIGIN}/login`);
    expect(db.tokens).toHaveLength(0);
  });

  it("sets a new password, signs out everywhere and notifies", async () => {
    const userId = (await confirmSignup(tokenFrom(await signUp()), NONCE))!;
    db.sessions.push({ userId }, { userId });
    const token = tokenFrom((await requestReset("priya@example.com"))!);

    const result = await completePasswordReset(token, NONCE, NEW_PW, ORIGIN);
    expect(result).toMatchObject({ ok: true, userId });
    expect(db.sessions).toHaveLength(0);
    expect(await passwordSignIn("priya@example.com", PW)).toBeNull();
    expect(await passwordSignIn("priya@example.com", NEW_PW)).toBe(userId);

    if (result.ok) await result.email();
    expect(mail.sendPasswordChangedEmail).toHaveBeenCalledOnce();
    expect(await completePasswordReset(token, NONCE, NEW_PW, ORIGIN)).toEqual({
      ok: false,
      reason: "INVALID",
    });
  });

  it("a weak new password is refused without using up the link", async () => {
    await confirmSignup(tokenFrom(await signUp()), NONCE);
    const token = tokenFrom((await requestReset("priya@example.com"))!);
    expect(await completePasswordReset(token, NONCE, "short", ORIGIN)).toEqual({
      ok: false,
      reason: "WEAK",
      problem: "TOO_SHORT",
    });
    expect(await completePasswordReset(token, NONCE, "priya-at-christmas", ORIGIN)).toMatchObject({
      reason: "WEAK",
      problem: "CONTEXT",
    });
    expect((await completePasswordReset(token, NONCE, NEW_PW, ORIGIN)).ok).toBe(true);
  });

  it("refuses a reset link from another browser", async () => {
    await confirmSignup(tokenFrom(await signUp()), NONCE);
    const token = tokenFrom((await requestReset("priya@example.com"))!);
    expect(await completePasswordReset(token, "other-browser", NEW_PW, ORIGIN)).toEqual({
      ok: false,
      reason: "INVALID",
    });
  });

  it("a sign-up link cannot be used as a reset link", async () => {
    const token = tokenFrom(await signUp());
    expect(await completePasswordReset(token, NONCE, NEW_PW, ORIGIN)).toEqual({
      ok: false,
      reason: "INVALID",
    });
  });
});
