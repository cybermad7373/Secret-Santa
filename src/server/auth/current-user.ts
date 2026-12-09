import "server-only";
import { redirect } from "next/navigation";
import { auth } from "./index";

export type Viewer = { id: string; email: string; name: string | null };

/** The signed-in user, or null. */
export async function currentUser(): Promise<Viewer | null> {
  const session = await auth();
  const u = session?.user;
  if (!u?.id || !u.email) return null;
  return { id: u.id, email: u.email, name: u.name ?? null };
}

/** The signed-in user; otherwise redirects to sign-in and comes back to `next`. */
export async function requireUser(next: string): Promise<Viewer> {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}
