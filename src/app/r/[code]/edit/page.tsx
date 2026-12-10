import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/server/auth/current-user";
import { getRoomPage } from "@/server/services/rooms";
import { can } from "@/domain/policy";
import { normalizeRoomCode } from "@/domain/room-code";
import { RoomForm } from "@/components/room-form";
import { NavLink, Page, SiteNav } from "@/components/ui";
import { updateRoomAction } from "@/app/rooms/actions";
import { roomToFormValues } from "@/app/rooms/form-defaults";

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
      <SiteNav>
        <NavLink href={`/r/${code}`}>Back to room</NavLink>
      </SiteNav>
      <Page eyebrow="Room details" title={`Edit ${page.room.name}`}>
        <RoomForm
          action={updateRoomAction}
          initial={roomToFormValues(page.room)}
          hidden={{ roomId: page.room.id, roomCode: code }}
          showParticipates={page.room.status === "DRAFT"}
          submitLabel="Save changes"
        />
      </Page>
    </>
  );
}
