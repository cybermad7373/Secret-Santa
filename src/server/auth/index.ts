import "server-only";
import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import Google from "next-auth/providers/google";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";
import Resend from "next-auth/providers/resend";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/server/db/client";
import { env } from "@/server/env";
import { log } from "@/server/log";
import { normalizeEmail } from "@/lib/email-address";
import { MAGIC_LINK_TTL_SECONDS } from "./magic-link-binding";
import { sendMagicLinkEmail } from "@/server/email/magic-link";
import { SESSION_MAX_AGE_SECONDS, SESSION_UPDATE_AGE_SECONDS, secureCookies } from "./session";

export const MAGIC_LINK_PROVIDER_ID = "resend";

function providers(): Provider[] {
  const e = env();
  const list: Provider[] = [];
  if (e.AUTH_MICROSOFT_ENTRA_ID_ID && e.AUTH_MICROSOFT_ENTRA_ID_SECRET) {
    list.push(
      MicrosoftEntraID({
        clientId: e.AUTH_MICROSOFT_ENTRA_ID_ID,
        clientSecret: e.AUTH_MICROSOFT_ENTRA_ID_SECRET,
        issuer: e.AUTH_MICROSOFT_ENTRA_ID_ISSUER,
      }),
    );
  }
  if (e.AUTH_GOOGLE_ID && e.AUTH_GOOGLE_SECRET) {
    list.push(Google({ clientId: e.AUTH_GOOGLE_ID, clientSecret: e.AUTH_GOOGLE_SECRET }));
  }
  list.push(
    Resend({
      id: MAGIC_LINK_PROVIDER_ID,
      apiKey: e.RESEND_API_KEY,
      from: e.EMAIL_FROM,
      maxAge: MAGIC_LINK_TTL_SECONDS,
      normalizeIdentifier: normalizeEmail,
      sendVerificationRequest: ({ identifier, url }) => sendMagicLinkEmail(identifier, url),
    }),
  );
  return list;
}

// Config is built per request so `next build` works without secrets.
export const { handlers, auth, signIn, signOut } = NextAuth(() => ({
  adapter: PrismaAdapter(prisma),
  providers: providers(),
  secret: env().AUTH_SECRET,
  session: { strategy: "database", maxAge: SESSION_MAX_AGE_SECONDS, updateAge: SESSION_UPDATE_AGE_SECONDS },
  pages: { signIn: "/login", verifyRequest: "/login/check-email", error: "/login" },
  callbacks: {
    // The default callback drops the user id; services need it to look up rooms and seats.
    session: ({ session, user }) => ({
      expires: session.expires,
      user: { id: user.id, name: user.name, email: user.email, image: user.image },
    }),
  },
  trustHost: true,
  // Explicit so password sign-in (./session.ts) sets the same cookie name.
  useSecureCookies: secureCookies(),
  logger: {
    error: (error) => log.error({ err: { name: error.name } }, "auth error"),
    warn: (code) => log.warn({ code }, "auth warning"),
    debug: () => {},
  },
}));

/** Available SSO providers, for rendering the login page. */
export function ssoProviders(): { id: string; name: string }[] {
  const e = env();
  const out: { id: string; name: string }[] = [];
  if (e.AUTH_MICROSOFT_ENTRA_ID_ID) out.push({ id: "microsoft-entra-id", name: "Microsoft" });
  if (e.AUTH_GOOGLE_ID) out.push({ id: "google", name: "Google" });
  return out;
}
