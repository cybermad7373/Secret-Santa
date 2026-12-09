import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/server/auth/current-user";
import { RoomForm } from "@/components/room-form";
import { Eyebrow, IslandNav } from "@/components/ui";
import { createRoomAction } from "../actions";
import { newRoomDefaults, timezoneList } from "../form-defaults";

export const metadata: Metadata = { title: "New room · Secret Santa" };

export default async function NewRoomPage() {
  await requireUser("/rooms/new");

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
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
        <header className="flex flex-col gap-4">
          <div className="rise">
            <Eyebrow>Host a room</Eyebrow>
          </div>
          <h1
            className="rise text-5xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-6xl"
            style={{ ["--d" as string]: "100ms" }}
          >
            New <span className="font-display font-normal italic text-festive">room</span>
          </h1>
          <p className="rise max-w-lg text-muted" style={{ ["--d" as string]: "200ms" }}>
            Set it up, then open it and share the link, QR code or room code. You can change anything until
            you open it.
          </p>
        </header>
        <RoomForm
          action={createRoomAction}
          initial={newRoomDefaults()}
          timezones={timezoneList()}
          detectTimezone
          submitLabel="Create room"
        />
      </main>
    </>
  );
}
