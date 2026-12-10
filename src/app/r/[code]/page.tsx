import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/auth/current-user";
import { appOrigin } from "@/server/auth/session";
import { getRoomPage } from "@/server/services/rooms";
import { getSecretView } from "@/server/services/room-flow";
import { qrPngDataUrl } from "@/server/qr";
import { can } from "@/domain/policy";
import { formatRoomCode, normalizeRoomCode } from "@/domain/room-code";
import {
  acknowledgeMatchAction,
  leaveRoomAction,
  markGiftPlacedAction,
  removeParticipantAction,
} from "@/app/rooms/actions";
import { CardForm } from "@/components/my-secrets";
import { RoomDetails } from "@/components/room-details";
import { ConfirmSubmit, HostSteps } from "@/components/room-steps";
import { Notice, StatusBadge, StatusPill } from "@/components/room-ui";
import { SharePanel } from "@/components/share-panel";
import { SubmitButton } from "@/components/submit-button";
import { ButtonLink, Card, Label, NavLink, SiteNav, linkClass, textAction } from "@/components/ui";

export const metadata: Metadata = { title: "Room · Secret Santa", referrer: "no-referrer" };

const STEP_DONE: Record<string, string> = {
  publish: "The room is open. Share the link, QR code or room code below.",
  freeze: "The room is frozen. Nobody can join or leave now. Draw names when you're ready.",
  draw: "Names are drawn. Everyone can now see who they give to — and only that.",
  reveal: "The Santas are revealed. Everyone sees the pair list and their Santa's message.",
  close: "The room is closed.",
};

export default async function RoomPage({ params, searchParams }: PageProps<"/r/[code]">) {
  const code = normalizeRoomCode((await params).code);
  if (!code) notFound();
  const viewer = await requireUser(`/r/${code}`);
  // Outsiders get a plain 404 so a guessed code reveals nothing.
  const page = await getRoomPage(viewer, code);
  if (!page) notFound();

  const sp = await searchParams;
  const { room, actor, canManage, mySeat, activeCount, roster } = page;
  const secrets = await getSecretView(viewer, room, actor);
  const allowed = (a: Parameters<typeof can>[1]) => can(actor, a, room).ok;

  const canShare = allowed("room.share") && room.joinToken;
  const origin = await appOrigin();
  const joinUrl = room.joinToken ? `${origin}/join/${room.joinToken}` : null;
  const hidden = (
    <>
      <input type="hidden" name="roomId" value={room.id} />
      <input type="hidden" name="roomCode" value={code} />
    </>
  );
  const stepDone = typeof sp.step === "string" ? STEP_DONE[sp.step] : undefined;
  const showRosterStatuses =
    room.status === "ASSIGNED" || room.status === "REVEALED" || room.status === "ARCHIVED";

  return (
    <>
      <SiteNav>
        <NavLink href="/">My rooms</NavLink>
      </SiteNav>

      <main
        id="main"
        className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-5 pb-24 pt-12 sm:px-6 sm:pt-16"
      >
        <header className="rise flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-accent">
              {canManage ? "You're hosting" : "You're in"}
            </span>
            <StatusBadge status={room.status} />
          </div>
          <h1 className="break-words text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
            {room.name}
          </h1>
          {room.description && (
            <p className="max-w-xl whitespace-pre-line text-[17px] leading-relaxed text-muted">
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
        {stepDone && <Notice tone="success">{stepDone}</Notice>}
        {room.status === "CANCELLED" && (
          <Notice tone="error">This room was cancelled. Its draw and cards were deleted.</Notice>
        )}

        {/* ---------- Reveal: who was my Santa ---------- */}
        {secrets.reveal?.mySanta && (
          <Card className="rise flex flex-col gap-4 p-6 sm:p-8">
            <Label>Your Secret Santa was</Label>
            <p className="text-3xl font-semibold tracking-[-0.02em] text-gold">
              {secrets.reveal.mySanta.name}
            </p>
            {secrets.reveal.mySanta.message ? (
              <blockquote className="whitespace-pre-line rounded-2xl bg-white/[0.04] p-5 text-[15px] leading-relaxed">
                {secrets.reveal.mySanta.message}
              </blockquote>
            ) : (
              <p className="text-sm text-muted">They didn&apos;t leave a message this time.</p>
            )}
          </Card>
        )}

        {/* ---------- My match ---------- */}
        {secrets.match && (
          <Card className="flex flex-col gap-5 p-6 sm:p-8">
            <div className="flex flex-col gap-1">
              <Label>You&apos;re the Secret Santa for</Label>
              <p className="text-3xl font-semibold tracking-[-0.02em]">{secrets.match.receiverName}</p>
              {room.status === "ASSIGNED" && (
                <p className="text-sm text-muted">Keep it to yourself until the reveal.</p>
              )}
            </div>

            {room.status === "ASSIGNED" && (
              <div className="flex flex-col gap-4 border-t border-line pt-5">
                {!secrets.match.giftPlaced && (
                  <p className="text-[15px] leading-relaxed text-muted">
                    Place your gift, then mark it here. The card unlocks after that: a few lines
                    describing {secrets.match.receiverName} and a private message for them.
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  {allowed("match.acknowledge") && !secrets.match.acknowledged && (
                    <form action={acknowledgeMatchAction}>
                      {hidden}
                      <SubmitButton variant="ghost" pendingLabel="Saving…">
                        I&apos;ve seen my match
                      </SubmitButton>
                    </form>
                  )}
                  {allowed("gift.place") && !secrets.match.giftPlaced && (
                    <form action={markGiftPlacedAction}>
                      {hidden}
                      <SubmitButton pendingLabel="Saving…">I&apos;ve placed the gift</SubmitButton>
                    </form>
                  )}
                  {secrets.match.giftPlaced && <Notice tone="success">Gift marked as placed.</Notice>}
                </div>
              </div>
            )}

            {secrets.match.giftPlaced &&
              (allowed("card.write") ? (
                <div className="border-t border-line pt-5">
                  <CardForm
                    roomId={room.id}
                    roomCode={code}
                    receiverName={secrets.match.receiverName}
                    initialDescription={secrets.match.myCard?.description ?? ""}
                    initialMessage={secrets.match.myCard?.message ?? ""}
                  />
                </div>
              ) : (
                (secrets.match.myCard?.description || secrets.match.myCard?.message) && (
                  <div className="flex flex-col gap-3 border-t border-line pt-5">
                    <span className="text-sm font-medium">The card you wrote</span>
                    {secrets.match.myCard?.description && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[13px] text-muted">Description</span>
                        <p className="whitespace-pre-line text-[15px] leading-relaxed">
                          {secrets.match.myCard.description}
                        </p>
                      </div>
                    )}
                    {secrets.match.myCard?.message && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[13px] text-muted">Private message</span>
                        <p className="whitespace-pre-line text-[15px] leading-relaxed text-muted">
                          {secrets.match.myCard.message}
                        </p>
                      </div>
                    )}
                  </div>
                )
              ))}
          </Card>
        )}

        {/* ---------- Waiting for the draw ---------- */}
        {mySeat && (room.status === "OPEN" || room.status === "LOCKED") && (
          <Notice>
            {room.status === "OPEN"
              ? "Names haven't been drawn yet. The host will freeze the room, then draw names."
              : "The room is frozen. Names will be drawn soon — you'll see your person here."}
          </Notice>
        )}

        {/* ---------- Host controls ---------- */}
        {canManage && (
          <HostSteps
            roomId={room.id}
            roomCode={code}
            roomName={room.name}
            status={room.status}
            activeCount={activeCount}
            progress={secrets.progress}
            canCancel={allowed("room.cancel")}
          />
        )}
        {allowed("room.update") && (
          <div className="-mt-4 flex">
            <ButtonLink href={`/r/${code}/edit`} variant="secondary">
              Edit details
            </ButtonLink>
          </div>
        )}

        {canShare && joinUrl && (
          <section className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold tracking-[-0.015em]">Invite people</h2>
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

        {/* ---------- The full reveal ---------- */}
        {secrets.reveal && secrets.reveal.pairs.length > 0 && (
          <Card className="flex flex-col gap-4 p-6 sm:p-8">
            <h2 className="text-xl font-semibold tracking-[-0.015em]">Who was whose Santa</h2>
            <ul className="flex flex-col">
              {secrets.reveal.pairs.map((p) => (
                <li
                  key={`${p.giverName}>${p.receiverName}`}
                  className="flex flex-col gap-2 border-b border-line py-3 last:border-0"
                >
                  <div className="flex items-center justify-between gap-4 text-[15px]">
                    <span className="min-w-0 truncate font-medium">{p.giverName}</span>
                    <span aria-hidden className="text-subtle">
                      →
                    </span>
                    <span className="sr-only">gave to</span>
                    <span className="min-w-0 truncate text-right">{p.receiverName}</span>
                  </div>
                  {p.description && (
                    <p className="whitespace-pre-line rounded-xl bg-white/[0.04] px-3 py-2 text-[13px] leading-relaxed text-muted">
                      {p.description}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* ---------- Roster (names and statuses) ---------- */}
        {canManage && roster && room.status !== "DRAFT" && room.status !== "CANCELLED" && (
          <Card className="flex flex-col gap-4 p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-semibold tracking-[-0.015em]">Who&apos;s in</h2>
              <span className="text-sm tabular-nums text-muted">{activeCount} joined</span>
            </div>
            {roster.length === 0 ? (
              <p className="text-sm text-muted">Nobody yet. Share the link or QR code to get people in.</p>
            ) : (
              <ul className="flex flex-col">
                {roster.map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-col gap-2 border-b border-line py-3 last:border-0"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="min-w-0 truncate text-[15px]">
                        {p.displayName}
                        {p.isMe && <span className="ml-2 text-[13px] text-subtle">You</span>}
                      </span>
                      {allowed("participant.remove") && !p.isMe && (
                        <form action={removeParticipantAction}>
                          {hidden}
                          <input type="hidden" name="participantId" value={p.id} />
                          <ConfirmSubmit
                            question={`Remove ${p.displayName}? They won't be able to rejoin on their own.`}
                            aria-label={`Remove ${p.displayName}`}
                            className="rounded-full px-3 py-1.5 text-[13px] text-muted transition-colors hover:bg-accent-soft hover:text-accent"
                          >
                            Remove
                          </ConfirmSubmit>
                        </form>
                      )}
                    </div>
                    {showRosterStatuses && (
                      <div className="flex flex-wrap gap-2">
                        <StatusPill done={p.seenMatch}>Seen match</StatusPill>
                        <StatusPill done={p.giftPlaced}>Gift placed</StatusPill>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <p className="text-[13px] leading-relaxed text-muted">
              You see names, each person&apos;s seen-match and gift-placed status, and counts. Who drew
              whom stays encrypted until the reveal — even from you — and card text is never shown to
              the host.
            </p>
          </Card>
        )}

        {/* ---------- My seat ---------- */}
        {mySeat ? (
          <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex flex-col gap-1">
              <Label>Your name in this room</Label>
              <span className="text-lg font-semibold tracking-[-0.01em]">{mySeat.displayName}</span>
              {!canManage && <span className="text-sm text-muted">{activeCount} people in this room.</span>}
            </div>
            {allowed("room.leave") && (
              <form action={leaveRoomAction}>
                <input type="hidden" name="roomId" value={room.id} />
                <ConfirmSubmit question="Leave this room?" className={textAction}>
                  Leave room
                </ConfirmSubmit>
              </form>
            )}
          </Card>
        ) : (
          canManage &&
          room.status === "OPEN" &&
          joinUrl && (
            <Notice>
              You&apos;re hosting without taking part. Want to draw a name too?{" "}
              <Link href={`/join/${room.joinToken}`} className={linkClass}>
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
