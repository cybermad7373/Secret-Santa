import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/auth/current-user";
import { appOrigin } from "@/server/auth/session";
import { getRoomPage } from "@/server/services/rooms";
import { qrPngDataUrl } from "@/server/qr";
import { can } from "@/domain/policy";
import { formatRoomCode, normalizeRoomCode } from "@/domain/room-code";
import { leaveRoomAction, removeParticipantAction } from "@/app/rooms/actions";
import { PublishForm } from "@/components/room-actions";
import { RoomDetails } from "@/components/room-details";
import { Notice, StatusBadge } from "@/components/room-ui";
import { SharePanel } from "@/components/share-panel";
import { Bezel, Eyebrow, IslandNav, PillLink } from "@/components/ui";

export const metadata: Metadata = { title: "Room · Secret Santa", referrer: "no-referrer" };

export default async function RoomPage({ params, searchParams }: PageProps<"/r/[code]">) {
  const code = normalizeRoomCode((await params).code);
  if (!code) notFound();
  const viewer = await requireUser(`/r/${code}`);
  // Outsiders get a plain 404 so a guessed code reveals nothing.
  const page = await getRoomPage(viewer, code);
  if (!page) notFound();

  const sp = await searchParams;
  const { room, actor, canManage, mySeat, activeCount, roster } = page;
  const canShare = can(actor, "room.share", room).ok && room.joinToken;
  const canLeave = can(actor, "room.leave", room).ok;
  const canRemove = can(actor, "participant.remove", room).ok;
  const canEdit = can(actor, "room.update", room).ok;

  const origin = await appOrigin();
  const joinUrl = room.joinToken ? `${origin}/join/${room.joinToken}` : null;

  return (
    <>
      <IslandNav>
        <Link
          href="/"
          className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:bg-white/6 hover:text-foreground"
        >
          My rooms
        </Link>
      </IslandNav>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
        <header className="flex flex-col gap-4">
          <div className="rise flex flex-wrap items-center gap-3">
            <Eyebrow>{canManage ? "You're hosting" : "You're in"}</Eyebrow>
            <StatusBadge status={room.status} />
          </div>
          <h1
            className="rise break-words text-4xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-6xl"
            style={{ ["--d" as string]: "100ms" }}
          >
            {room.name}
          </h1>
          {room.description && (
            <p
              className="rise max-w-xl whitespace-pre-line leading-relaxed text-muted"
              style={{ ["--d" as string]: "200ms" }}
            >
              {room.description}
            </p>
          )}
        </header>

        {sp.joined && mySeat && (
          <Notice tone="success">
            You&apos;re in as <strong>{mySeat.displayName}</strong>. When names are drawn you&apos;ll see who
            you give a gift to — and only you.
          </Notice>
        )}
        {sp.published && room.status === "OPEN" && (
          <Notice tone="success">
            The room is open. Share it below — people can join until the join deadline.
          </Notice>
        )}

        {canManage && room.status === "DRAFT" && (
          <Bezel coreClassName="flex flex-col gap-5 p-6 sm:p-8">
            <div className="flex flex-col gap-2">
              <h2 className="text-xl font-medium tracking-tight">Ready to invite people?</h2>
              <p className="text-sm leading-relaxed text-muted">
                This room is a draft. Check the details below, then open it to get the invite link, QR code
                and room code. After opening, the settings are fixed.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <PublishForm roomId={room.id} roomCode={code} />
              {canEdit && (
                <PillLink href={`/r/${code}/edit`} variant="ghost">
                  Edit details
                </PillLink>
              )}
            </div>
          </Bezel>
        )}

        {canShare && joinUrl && (
          <section className="flex flex-col gap-4">
            <h2 className="text-xl font-medium tracking-tight">Invite people</h2>
            <SharePanel
              roomName={room.name}
              joinUrl={joinUrl}
              joinCodeUrl={`${origin}/join`}
              code={formatRoomCode(code)}
              qrPng={await qrPngDataUrl(joinUrl)}
              posterHref={`/r/${code}/poster`}
            />
          </section>
        )}

        {canManage && roster && room.status !== "DRAFT" && (
          <Bezel coreClassName="flex flex-col gap-5 p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-medium tracking-tight">Who&apos;s in</h2>
              <span className="font-mono text-sm text-muted">
                {activeCount}
                {room.expectedCount ? ` / ${room.expectedCount}` : ""} joined
              </span>
            </div>
            {roster.length === 0 ? (
              <p className="text-sm text-muted">Nobody yet. Share the link or QR code to get people in.</p>
            ) : (
              <ul className="flex flex-col">
                {roster.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-4 border-b border-white/6 py-3 last:border-0"
                  >
                    <span className="min-w-0 truncate text-sm">
                      {p.displayName}
                      {p.isMe && <span className="ml-2 text-xs text-muted">(you)</span>}
                    </span>
                    {canRemove && !p.isMe && (
                      <form action={removeParticipantAction}>
                        <input type="hidden" name="roomId" value={room.id} />
                        <input type="hidden" name="roomCode" value={code} />
                        <input type="hidden" name="participantId" value={p.id} />
                        <button
                          type="submit"
                          aria-label={`Remove ${p.displayName}`}
                          className="rounded-full px-3 py-1.5 text-xs text-muted transition-colors hover:bg-crimson/15 hover:text-[#ff8a9e]"
                        >
                          Remove
                        </button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs leading-relaxed text-muted">
              You only ever see names here. Who draws whom stays hidden from you, even as host.
            </p>
          </Bezel>
        )}

        {mySeat ? (
          <Bezel coreClassName="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase tracking-[0.22em] text-muted">
                Your name in this room
              </span>
              <span className="text-lg font-medium">{mySeat.displayName}</span>
              {!canManage && (
                <span className="text-sm text-muted">{activeCount} people have joined so far.</span>
              )}
            </div>
            {canLeave && (
              <form action={leaveRoomAction}>
                <input type="hidden" name="roomId" value={room.id} />
                <button
                  type="submit"
                  className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:bg-white/6 hover:text-foreground"
                >
                  Leave room
                </button>
              </form>
            )}
          </Bezel>
        ) : (
          canManage &&
          room.status === "OPEN" &&
          joinUrl && (
            <Notice>
              You&apos;re hosting without taking part. Want to draw a name too?{" "}
              <Link href={`/join/${room.joinToken}`} className="text-foreground underline underline-offset-4">
                Join your own room
              </Link>
              .
            </Notice>
          )
        )}

        <RoomDetails room={room} />
      </main>
    </>
  );
}
