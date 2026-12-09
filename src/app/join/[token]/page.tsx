import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/server/auth/current-user";
import { getJoinPreview } from "@/server/services/rooms";
import { JoinForm } from "@/components/room-actions";
import { RoomDetails } from "@/components/room-details";
import { Notice } from "@/components/room-ui";
import { Bezel, Eyebrow, IslandNav, PillLink } from "@/components/ui";

export const metadata: Metadata = { title: "Join a room · Secret Santa", referrer: "no-referrer" };

const BLOCKED: Record<string, string> = {
  NOT_OPEN: "This room isn't taking new people right now.",
  REMOVED: "The organizer removed you from this room. Ask them if this was a mistake.",
  DEADLINE_PASSED: "The join deadline for this room has passed.",
  DOMAIN_NOT_ALLOWED:
    "This room is only for people with certain work email addresses, and the one you're signed in with isn't on the list.",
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
      <IslandNav />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
        <header className="flex flex-col items-start gap-4">
          <div className="rise">
            <Eyebrow>You&apos;re invited</Eyebrow>
          </div>
          <h1
            className="rise break-words text-4xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-6xl"
            style={{ ["--d" as string]: "100ms" }}
          >
            {room.name}
          </h1>
          {room.description && (
            <p className="rise whitespace-pre-line leading-relaxed text-muted">{room.description}</p>
          )}
          <p className="text-sm text-muted">{preview.activeCount} people have joined so far.</p>
        </header>

        <Bezel coreClassName="flex flex-col gap-5 p-6 sm:p-8">
          {!viewer ? (
            <>
              <p className="leading-relaxed text-muted">
                Sign in to join. You&apos;ll come straight back here afterwards.
              </p>
              <PillLink href={`/login?next=${encodeURIComponent(next)}`}>Sign in to join</PillLink>
            </>
          ) : blocked ? (
            <>
              <Notice tone="error">{BLOCKED[blocked]}</Notice>
              {preview.isAdmin && (
                <Link href={`/r/${room.code}`} className="text-sm text-muted underline underline-offset-4">
                  Go to your room
                </Link>
              )}
            </>
          ) : (
            <JoinForm token={token} suggestedName={preview.suggestedName ?? ""} />
          )}
        </Bezel>

        <RoomDetails room={room} />
      </main>
    </>
  );
}
