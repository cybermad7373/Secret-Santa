import type { Metadata } from "next";
import { requireUser } from "@/server/auth/current-user";
import { JoinCodeForm } from "@/components/room-actions";
import { Card, NavLink, Page, SiteNav } from "@/components/ui";

export const metadata: Metadata = { title: "Join with a code · Secret Santa" };

/** Join by typing the 8-character room code (SPEC §2). */
export default async function JoinByCodePage() {
  await requireUser("/join");
  return (
    <>
      <SiteNav>
        <NavLink href="/">My rooms</NavLink>
      </SiteNav>
      <Page
        width="narrow"
        eyebrow="Join a room"
        title={
          <>
            Enter your <span className="accent-word">room code</span>
          </>
        }
        description="It's 8 letters and numbers, like ABCD-EFGH. Ask your organizer for it."
      >
        <Card className="p-6 sm:p-8">
          <JoinCodeForm />
        </Card>
      </Page>
    </>
  );
}
