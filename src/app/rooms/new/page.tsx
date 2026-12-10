import type { Metadata } from "next";
import { requireUser } from "@/server/auth/current-user";
import { RoomForm } from "@/components/room-form";
import { NavLink, Page, SiteNav } from "@/components/ui";
import { createRoomAction } from "../actions";
import { newRoomDefaults } from "../form-defaults";

export const metadata: Metadata = { title: "New room · Secret Santa" };

export default async function NewRoomPage() {
  await requireUser("/rooms/new");

  return (
    <>
      <SiteNav>
        <NavLink href="/">My rooms</NavLink>
      </SiteNav>
      <Page
        eyebrow="Host a room"
        title={
          <>
            New <span className="accent-word">room</span>
          </>
        }
        description="Just a name is enough. Open it, share the link, and move the room along one step at a time when your group is ready."
      >
        <RoomForm action={createRoomAction} initial={newRoomDefaults()} submitLabel="Create room" />
      </Page>
    </>
  );
}
