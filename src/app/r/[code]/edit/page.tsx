import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/server/auth/current-user";
import { getRoomPage } from "@/server/services/rooms";
import { can } from "@/domain/policy";
import { normalizeRoomCode } from "@/domain/room-code";
import { RoomForm } from "@/components/room-form";
import { Eyebrow, IslandNav } from "@/components/ui";
import { updateRoomAction } from "@/app/rooms/actions";
import { roomToFormValues, timezoneList } from "@/app/rooms/form-defaults";

export const metadata: Metadata = { title: "Edit room · Secret Santa" };

export default async function EditRoomPage({ params }: PageProps<"/r/[code]/edit">) {
  const code = normalizeRoomCode((await params).code);
  if (!code) notFound();
  const viewer = await requireUser(`/r/${code}/edit`);
  const page = await getRoomPage(viewer, code);
  if (!page || !page.canManage) notFound();
  if (!can(page.actor, "room.update", page.room).ok) redirect(`/r/${code}`);

  return (
    <>
      <IslandNav>
        <Link
          href={`/r/${code}`}
          className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:bg-white/6 hover:text-foreground"
        >
          Back to room
        </Link>
      </IslandNav>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
        <header className="flex flex-col gap-4">
          <Eyebrow>Draft</Eyebrow>
          <h1 className="text-4xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-5xl">
            Edit {page.room.name}
          </h1>
        </header>
        <RoomForm
          action={updateRoomAction}
          initial={roomToFormValues(page.room)}
          timezones={timezoneList()}
          hidden={{ roomId: page.room.id, roomCode: code }}
          submitLabel="Save changes"
        />
      </main>
    </>
  );
}
