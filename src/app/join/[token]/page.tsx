import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/server/auth/current-user";
import { getJoinPreview } from "@/server/services/rooms";
import { JoinForm } from "@/components/room-actions";
import { RoomDetails } from "@/components/room-details";
import { Notice } from "@/components/room-ui";
import { ButtonLink, Card, SiteNav, linkClass } from "@/components/ui";

export const metadata: Metadata = { title: "Join a room · Secret Santa", referrer: "no-referrer" };

const BLOCKED: Record<string, string> = {
  NOT_OPEN: "This room isn't taking new people any more — the host has frozen it.",
  REMOVED: "The organizer removed you from this room. Ask them if this was a mistake.",
  FULL: "This room is full.",
};

/** Landing page for the invite link and QR code (SPEC §3.3). */
export default async function JoinPage({ params }: PageProps<"/join/[token]">) {
  const { token } = await params;
  if (token.length < 16 || token.length > 100) notFound();
  const viewer = await currentUser();
  const preview = await getJoinPreview(token, viewer);
  if (!preview) notFound();
  // Re-scanning the QR reopens the same seat (SPEC §2).
  if (preview.seat === "ACTIVE") redirect(`/r/${preview.room.code}`);

  const { room, blocked } = preview;
  const next = `/join/${token}`;

  return (
    <>
      <SiteNav />
      <main
        id="main"
        className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 px-5 pb-24 pt-12 sm:px-6 sm:pt-16"
      >
        <header className="rise flex flex-col items-start gap-3">
          <p className="text-sm font-semibold text-accent">You&apos;re invited</p>
          <h1 className="break-words text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
            {room.name}
          </h1>
          {room.description && (
            <p className="whitespace-pre-line text-[17px] leading-relaxed text-muted">{room.description}</p>
          )}
          <p className="text-sm text-subtle">{preview.activeCount} people have joined so far.</p>
        </header>

        <Card className="flex flex-col gap-5 p-6 sm:p-8">
          {!viewer ? (
            <>
              <p className="text-[15px] leading-relaxed text-muted">
                Sign in to join. You&apos;ll come straight back here afterwards.
              </p>
              <ButtonLink href={`/login?next=${encodeURIComponent(next)}`}>Sign in to join</ButtonLink>
            </>
          ) : blocked ? (
            <>
              <Notice tone="error">{BLOCKED[blocked]}</Notice>
              {preview.isAdmin && (
                <Link href={`/r/${room.code}`} className={`text-sm ${linkClass}`}>
                  Go to your room
                </Link>
              )}
            </>
          ) : (
            <JoinForm token={token} suggestedName={preview.suggestedName ?? ""} />
          )}
        </Card>

        <RoomDetails room={room} />
      </main>
    </>
  );
}
