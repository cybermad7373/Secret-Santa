"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn, MAGIC_LINK_PROVIDER_ID } from "@/server/auth";
import { createBinding, MAGIC_LINK_TTL_SECONDS, NONCE_COOKIE } from "@/server/auth/magic-link-binding";
import { normalizeEmail } from "@/lib/email-address";
import { safeNext } from "@/lib/safe-next";
import { clientIp, hitAll, LIMITS } from "@/server/rate-limit";

const emailForm = z.object({ email: z.string().trim().min(3).max(254) });
const ssoForm = z.object({ provider: z.enum(["google", "microsoft-entra-id"]) });

export async function requestMagicLink(formData: FormData) {
  const parsed = emailForm.safeParse({ email: formData.get("email") });
  if (!parsed.success) redirect("/login?error=InvalidEmail");

  let email: string;
  try {
    email = normalizeEmail(parsed.data.email);
  } catch {
    redirect("/login?error=InvalidEmail");
  }

  // SPEC §9.2: 5 requests / 15 min per email.
  const allowed = await hitAll([
    [LIMITS.magicLinkPerEmail, email],
    [LIMITS.magicLinkPerIp, await clientIp()],
  ]);
  if (!allowed) redirect("/login?error=RateLimited");

  const nonce = await createBinding(email);
  (await cookies()).set(NONCE_COOKIE, nonce, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth/callback",
    maxAge: MAGIC_LINK_TTL_SECONDS,
  });

  await signIn(MAGIC_LINK_PROVIDER_ID, { email, redirectTo: safeNext(formData.get("next")) });
}

export async function signInWithSso(formData: FormData) {
  const parsed = ssoForm.safeParse({ provider: formData.get("provider") });
  if (!parsed.success) redirect("/login");
  await signIn(parsed.data.provider, { redirectTo: safeNext(formData.get("next")) });
}
