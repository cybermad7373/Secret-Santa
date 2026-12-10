import Link from "next/link";
import { signOut, ssoProviders } from "@/server/auth";
import { currentUser } from "@/server/auth/current-user";
import { listMyRooms } from "@/server/services/rooms";
import { formatRoomCode } from "@/domain/room-code";
import { JoinCodeForm } from "@/components/room-actions";
import { StatusBadge } from "@/components/room-ui";
import { signInWithSso } from "@/app/login/actions";
import { SantaScroll } from "@/components/fx/santa-scroll";
import { ProviderGlyph } from "@/components/provider-glyph";
import { SubmitButton } from "@/components/submit-button";
import { ChevronRight, GiftIcon } from "@/components/graphics";
import { ButtonLink, Card, NavLink, SiteNav, textAction } from "@/components/ui";

async function doSignOut() {
  "use server";
  await signOut({ redirectTo: "/login" });
}

export default async function HomePage() {
  const viewer = await currentUser();
  if (!viewer) return <Landing google={ssoProviders().some((p) => p.id === "google")} />;
  const rooms = await listMyRooms(viewer);

  return (
    <>
      <SiteNav>
        <form action={doSignOut}>
          <button type="submit" className={textAction}>
            Sign out
          </button>
        </form>
      </SiteNav>

      <main
        id="main"
        className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-5 pb-24 pt-12 sm:px-6 sm:pt-16"
      >
        <header className="rise flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            <h1 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
              Your <span className="accent-word">rooms</span>
            </h1>
            <p className="truncate text-[15px] text-muted">{viewer.email}</p>
          </div>
          <ButtonLink href="/rooms/new">New room</ButtonLink>
        </header>

        {rooms.length === 0 ? (
          <Card className="flex flex-col items-center gap-4 px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <GiftIcon className="h-7 w-7" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h2 className="text-xl font-semibold tracking-[-0.015em]">No rooms yet</h2>
              <p className="mx-auto max-w-sm text-[15px] leading-relaxed text-muted">
                Host your own, or open an invite link from someone else and the room shows up here.
              </p>
            </div>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <ul className="divide-y divide-line">
              {rooms.map((r) => (
                <li key={r.code}>
                  <Link
                    href={`/r/${r.code}`}
                    className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-white/[0.03] sm:px-6"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-[17px] font-semibold tracking-[-0.01em]">
                          {r.name}
                        </span>
                        {r.isAdmin && <span className="shrink-0 text-xs font-medium text-subtle">Host</span>}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-muted">
                        <StatusBadge status={r.status} />
                        <span>{r.joined} joined</span>
                        {r.isAdmin && <span>You&apos;re hosting</span>}
                      </div>
                    </div>
                    <span className="hidden font-mono text-xs tracking-[0.12em] text-subtle sm:block">
                      {formatRoomCode(r.code)}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-subtle transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card className="flex flex-col gap-4 p-6 sm:p-8">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">Have a room code?</h2>
            <p className="text-[15px] text-muted">Enter the code your organizer shared to join their room.</p>
          </div>
          <JoinCodeForm compact />
        </Card>
      </main>
    </>
  );
}

function Landing({ google }: { google: boolean }) {
  return (
    <>
      <SiteNav>
        <NavLink href="/login">Sign in</NavLink>
      </SiteNav>

      <main id="main" className="flex flex-1 flex-col">
        <SantaScroll
          intro={
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
              <h1
                className="rise text-[clamp(2.75rem,7.5vw,5.75rem)] font-semibold leading-[1.02] tracking-[-0.04em]"
                style={{ ["--d" as string]: "60ms" }}
              >
                The gift is the <span className="accent-word">only</span> surprise.
              </h1>
              <p
                className="rise mt-5 max-w-md text-lg leading-relaxed text-muted sm:text-xl"
                style={{ ["--d" as string]: "160ms" }}
              >
                Secret Santa where nobody, not even the organizer, sees who gives to whom.
              </p>
              <div
                className="rise mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
                style={{ ["--d" as string]: "260ms" }}
              >
                <ButtonLink href="/login">Get started</ButtonLink>
                {google && <GoogleSignIn />}
              </div>
            </div>
          }
          outro={
            <div className="mx-auto flex max-w-xl flex-col items-center gap-7 text-center">
              <h2 className="text-[clamp(2.25rem,5.5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
                Ready when <span className="accent-word">you</span> are.
              </h2>
              <ButtonLink href="/login">Start a room</ButtonLink>
            </div>
          }
        />
      </main>
    </>
  );
}

/** One-click Google sign-in; same server action as the login page. */
function GoogleSignIn() {
  return (
    <form action={signInWithSso} className="w-full sm:w-auto">
      <input type="hidden" name="provider" value="google" />
      <SubmitButton variant="ghost" icon={<ProviderGlyph id="google" />} pendingLabel="Redirecting…">
        Continue with Google
      </SubmitButton>
    </form>
  );
}
