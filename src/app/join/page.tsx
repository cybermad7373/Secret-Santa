import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/server/auth/current-user";
import { JoinCodeForm } from "@/components/room-actions";
import { Bezel, Eyebrow, IslandNav } from "@/components/ui";

export const metadata: Metadata = { title: "Join with a code · Secret Santa" };

/** Join by typing the 8-character room code (SPEC §2). */
export default async function JoinByCodePage() {
  await requireUser("/join");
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
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-4 pb-16 pt-28 sm:px-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <Eyebrow>Join a room</Eyebrow>
          <h1 className="text-4xl font-semibold leading-none tracking-[-0.04em]">
            Enter your <span className="font-display font-normal italic text-festive">room code</span>
          </h1>
          <p className="text-sm text-muted">
            It&apos;s 8 letters and numbers, like ABCD-EFGH. Ask your organizer for it.
          </p>
        </div>
        <Bezel coreClassName="p-6 sm:p-8">
          <JoinCodeForm />
        </Bezel>
      </main>
    </>
  );
}
