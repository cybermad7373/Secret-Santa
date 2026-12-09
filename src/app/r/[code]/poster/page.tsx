import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/server/auth/current-user";
import { appOrigin } from "@/server/auth/session";
import { getRoomPage } from "@/server/services/rooms";
import { qrPngDataUrl } from "@/server/qr";
import { can } from "@/domain/policy";
import { formatRoomCode, normalizeRoomCode } from "@/domain/room-code";
import { formatInZone } from "@/lib/zoned-time";
import { formatBudget } from "@/components/room-details";
import { PrintButton } from "@/components/print-button";

export const metadata: Metadata = { title: "Poster · Secret Santa", referrer: "no-referrer" };

/** Printable A4 invite: pin it by the coffee machine. */
export default async function PosterPage({ params }: PageProps<"/r/[code]/poster">) {
  const code = normalizeRoomCode((await params).code);
  if (!code) notFound();
  const viewer = await requireUser(`/r/${code}/poster`);
  const page = await getRoomPage(viewer, code);
  if (!page || !page.canManage) notFound();
  const { room, actor } = page;
  if (!can(actor, "room.share", room).ok || !room.joinToken) redirect(`/r/${code}`);

  const origin = await appOrigin();
  const joinUrl = `${origin}/join/${room.joinToken}`;
  const qr = await qrPngDataUrl(joinUrl);
  const budget = formatBudget(room.budgetMin, room.budgetMax, room.currency);

  return (
    <div className="fixed inset-0 z-[70] overflow-auto bg-white text-[#07080d] print:static">
      <div className="no-print sticky top-0 flex items-center justify-between gap-4 border-b border-black/10 bg-white/90 px-4 py-3 backdrop-blur">
        <Link href={`/r/${code}`} className="text-sm text-black/60 hover:text-black">
          ← Back to room
        </Link>
        <PrintButton />
      </div>

      <article className="mx-auto flex min-h-[calc(100dvh-60px)] max-w-[720px] flex-col items-center justify-center gap-8 px-8 py-12 text-center print:min-h-0 print:py-0">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-[#c8102e]">You&apos;re invited</p>
        <h1 className="font-display text-6xl italic leading-none sm:text-7xl">Secret Santa</h1>
        <p className="break-words text-3xl font-semibold tracking-tight">{room.name}</p>

        {/* eslint-disable-next-line @next/next/no-img-element -- data URL, nothing to optimize */}
        <img src={qr} alt="QR code to join" width={320} height={320} className="h-80 w-80" />

        <div className="flex flex-col gap-2">
          <p className="text-lg">Scan to join, or go to</p>
          <p className="font-mono text-lg">{origin.replace(/^https?:\/\//, "")}/join</p>
          <p className="text-lg">and enter the code</p>
          <p className="font-mono text-5xl font-semibold tracking-[0.2em]">{formatRoomCode(code)}</p>
        </div>

        <dl className="grid w-full grid-cols-1 gap-3 border-t border-black/10 pt-6 text-left sm:grid-cols-2">
          {room.joinDeadline && (
            <div>
              <dt className="text-xs uppercase tracking-[0.2em] text-black/50">Join by</dt>
              <dd>{formatInZone(room.joinDeadline, room.timezone, true)}</dd>
            </div>
          )}
          {room.revealAt && (
            <div>
              <dt className="text-xs uppercase tracking-[0.2em] text-black/50">Reveal</dt>
              <dd>{formatInZone(room.revealAt, room.timezone, true)}</dd>
            </div>
          )}
          {budget && (
            <div>
              <dt className="text-xs uppercase tracking-[0.2em] text-black/50">Budget</dt>
              <dd>{budget}</dd>
            </div>
          )}
          {room.location && (
            <div>
              <dt className="text-xs uppercase tracking-[0.2em] text-black/50">Gift drop</dt>
              <dd>{room.location}</dd>
            </div>
          )}
        </dl>
      </article>
    </div>
  );
}
