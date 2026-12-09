import { describe, expect, it } from "vitest";
import { forgotForm, resetForm, signInForm, signUpForm, tokenField } from "./auth-forms";

const TOKEN = "A".repeat(43);

describe("signUpForm", () => {
  const ok = {
    name: "  Priya  ",
    email: " Priya@Example.com ",
    password: "tinsel-otter-marmalade",
    confirmPassword: "tinsel-otter-marmalade",
  };

  it("accepts a valid signup and normalizes name and email", () => {
    const r = signUpForm.safeParse(ok);
    expect(r.success).toBe(true);
    expect(r.data).toMatchObject({ name: "Priya", email: "priya@example.com" });
  });

  it("rejects mismatched confirmation on confirmPassword", () => {
    const r = signUpForm.safeParse({ ...ok, confirmPassword: "tinsel-otter-marmalad" });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toContain("confirmPassword");
  });

  it("applies the password policy with email context", () => {
    const r = signUpForm.safeParse({
      ...ok,
      password: "priya-is-great!",
      confirmPassword: "priya-is-great!",
    });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toContain("password");
  });

  it.each(["", "   ", "a".repeat(61), "Bad\u0000Name", "Zero​Width"])("rejects name %j", (name) => {
    expect(signUpForm.safeParse({ ...ok, name }).success).toBe(false);
  });

  it.each(["not-an-email", "a@b", "a@b.com,c@d.com", "x".repeat(250) + "@b.com"])(
    "rejects email %j",
    (email) => {
      expect(signUpForm.safeParse({ ...ok, email }).success).toBe(false);
    },
  );

  it("rejects non-string input", () => {
    expect(signUpForm.safeParse({ ...ok, password: null }).success).toBe(false);
  });
});

describe("signInForm", () => {
  it("does not apply the policy (old passwords still sign in)", () => {
    expect(signInForm.safeParse({ email: "a@b.com", password: "short" }).success).toBe(true);
  });

  it("caps password length to bound hashing cost", () => {
    expect(signInForm.safeParse({ email: "a@b.com", password: "x".repeat(1025) }).success).toBe(false);
  });

  it("requires a password", () => {
    expect(signInForm.safeParse({ email: "a@b.com", password: "" }).success).toBe(false);
  });
});

describe("forgotForm", () => {
  it("normalizes the email", () => {
    expect(forgotForm.parse({ email: "A@B.com" }).email).toBe("a@b.com");
  });
});

describe("resetForm", () => {
  it("accepts a well-formed token and matching passwords", () => {
    const r = resetForm.safeParse({ token: TOKEN, password: "abc", confirmPassword: "abc" });
    expect(r.success).toBe(true);
  });

  it("rejects mismatched passwords", () => {
    const r = resetForm.safeParse({ token: TOKEN, password: "abc", confirmPassword: "abd" });
    expect(r.success).toBe(false);
  });
});

describe("tokenField", () => {
  it.each(["", "short", "A".repeat(42), "A".repeat(44), "A".repeat(42) + "="])("rejects %j", (t) => {
    expect(tokenField.safeParse(t).success).toBe(false);
  });

  it("accepts 43 base64url characters", () => {
    expect(tokenField.safeParse("abc-_" + "Z".repeat(38)).success).toBe(true);
  });
});
