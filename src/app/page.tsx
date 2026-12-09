import Link from "next/link";
import { signOut, ssoProviders } from "@/server/auth";
import { currentUser } from "@/server/auth/current-user";
import { listMyRooms } from "@/server/services/rooms";
import { formatRoomCode } from "@/domain/room-code";
import { formatInZone } from "@/lib/zoned-time";
import { JoinCodeForm } from "@/components/room-actions";
import { StatusBadge } from "@/components/room-ui";
import { signInWithSso } from "@/app/login/actions";
import { Magnetic } from "@/components/fx/magnetic";
import { Reveal } from "@/components/fx/reveal";
import { Tilt } from "@/components/fx/tilt";
import { ProviderGlyph } from "@/components/provider-glyph";
import { SubmitButton } from "@/components/submit-button";
import { GiftHero, GiftStack, LockIcon, ShuffleIcon, SparkleIcon, UsersIcon } from "@/components/graphics";
import { Bezel, Eyebrow, IslandNav, PillLink } from "@/components/ui";

async function doSignOut() {
  "use server";
  await signOut({ redirectTo: "/login" });
}

const STEPS = [
  {
    icon: UsersIcon,
    title: "Gather the room",
    body: "Share a link, a QR code or a short room code. People join from their phone in seconds.",
  },
  {
    icon: ShuffleIcon,
    title: "Draw in the dark",
    body: "Pairs are drawn and encrypted on the server. Each person sees only who they give to.",
  },
  {
    icon: SparkleIcon,
    title: "Drop, guess, reveal",
    body: "Leave gifts on drop day, guess your Santa, then reveal together.",
  },
];

const TICKER = [
  "No peeking",
  "Join by QR",
  "Wishlists",
  "Exclusions",
  "Gift drop day",
  "Guess your Santa",
  "Reveal party",
];

export default async function HomePage() {
  const viewer = await currentUser();
  if (!viewer) return <Landing google={ssoProviders().some((p) => p.id === "google")} />;
  const rooms = await listMyRooms(viewer);

  return (
    <>
      <IslandNav>
        <form action={doSignOut}>
          <button
            type="submit"
            className="rounded-full px-4 py-2 text-sm text-muted transition-colors duration-500 ease-spring hover:bg-white/6 hover:text-foreground"
          >
            Sign out
          </button>
        </form>
      </IslandNav>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
        <header className="flex flex-col gap-4">
          <div className="rise">
            <Eyebrow>Signed in</Eyebrow>
          </div>
          <h1
            className="rise text-5xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-7xl"
            style={{ ["--d" as string]: "100ms" }}
          >
            My <span className="font-display font-normal italic text-festive">rooms</span>
          </h1>
          <p className="rise truncate text-sm text-muted" style={{ ["--d" as string]: "200ms" }}>
            {viewer.email}
          </p>
        </header>

        <Reveal delay={150}>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Magnetic>
              <PillLink href="/rooms/new">Create a room</PillLink>
            </Magnetic>
          </div>
        </Reveal>

        <Reveal delay={200}>
          <Bezel coreClassName="flex flex-col gap-3 p-6 sm:p-8">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-medium tracking-tight">Got a room code?</h2>
              <p className="text-sm text-muted">Type the code your organizer shared to join their room.</p>
            </div>
            <JoinCodeForm compact />
          </Bezel>
        </Reveal>

        {rooms.length === 0 ? (
          <Reveal delay={250}>
            <Bezel coreClassName="flex flex-col items-center gap-6 px-6 py-14 text-center sm:py-20">
              <GiftStack className="w-56 sm:w-64" />
              <div className="flex flex-col gap-2">
                <h2 className="text-xl font-medium tracking-tight">No rooms yet</h2>
                <p className="mx-auto max-w-sm text-sm leading-relaxed text-muted">
                  Host your own room, or open an invite link or QR code from someone else and the room shows
                  up here.
                </p>
              </div>
            </Bezel>
          </Reveal>
        ) : (
          <ul className="flex flex-col gap-4">
            {rooms.map((r, i) => (
              <Reveal key={r.code} delay={Math.min(250 + i * 60, 600)}>
                <li>
                  <Link href={`/r/${r.code}`} className="group block">
                    <Bezel coreClassName="flex flex-col gap-3 p-6 transition-colors group-hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={r.status} />
                          {r.isAdmin && (
                            <span className="rounded-full bg-white/6 px-3 py-1 text-xs text-muted">Host</span>
                          )}
                        </div>
                        <span className="truncate text-lg font-medium tracking-tight">{r.name}</span>
                        <span className="text-sm text-muted">
                          {r.joined}
                          {r.isAdmin && r.expectedCount ? ` / ${r.expectedCount}` : ""} joined
                          {r.revealAt ? ` · Reveal ${formatInZone(r.revealAt, r.timezone)}` : ""}
                        </span>
                      </div>
                      <span className="font-mono text-xs tracking-[0.2em] text-muted">
                        {formatRoomCode(r.code)}
                      </span>
                    </Bezel>
                  </Link>
                </li>
              </Reveal>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

function Landing({ google }: { google: boolean }) {
  return (
    <>
      <IslandNav>
        <PillLinkSmall />
      </IslandNav>

      <main className="flex flex-1 flex-col">
        {/* Hero: editorial split */}
        <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 pb-16 pt-32 sm:px-6 md:min-h-dvh md:grid-cols-12 md:gap-8 md:pt-24">
          <div className="flex flex-col gap-8 md:col-span-7">
            <div className="rise">
              <Eyebrow>Private by design</Eyebrow>
            </div>
            <h1
              className="rise text-[clamp(3rem,9vw,6.5rem)] font-semibold leading-[0.9] tracking-[-0.05em]"
              style={{ ["--d" as string]: "120ms" }}
            >
              <span className="text-shine">The gift is</span>
              <br />
              <span className="text-shine">the </span>
              <span className="font-display font-normal italic text-festive">only</span>
              <br />
              <span className="text-shine">surprise.</span>
            </h1>
            <p
              className="rise max-w-md text-lg leading-relaxed text-muted"
              style={{ ["--d" as string]: "240ms" }}
            >
              Run your office gift exchange. Nobody, not even the organizer, can see who gives to whom.
            </p>
            <div className="rise flex flex-col gap-3 sm:flex-row" style={{ ["--d" as string]: "360ms" }}>
              <Magnetic>
                <PillLink href="/login">Get started</PillLink>
              </Magnetic>
              {google && <GoogleSignIn />}
            </div>
          </div>

          <div className="rise md:col-span-5" style={{ ["--d" as string]: "300ms" }}>
            <Tilt className="mx-auto w-full max-w-md">
              <Bezel className="group float">
                <div className="relative overflow-hidden rounded-[inherit] px-6 pb-6 pt-10">
                  <div
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(60%_60%_at_50%_30%,rgba(255,59,92,0.25),transparent)]"
                  />
                  <GiftHero className="relative mx-auto w-full max-w-[320px] [transform:translateZ(60px)]" />
                  <div className="relative mt-2 flex items-center justify-between rounded-2xl bg-white/4 px-4 py-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] [transform:translateZ(30px)]">
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase tracking-[0.22em] text-muted">You give to</span>
                      <span
                        className="font-mono text-sm tracking-[0.3em] text-foreground/80"
                        aria-label="hidden"
                      >
                        ••••••••
                      </span>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-pine/15 text-pine">
                      <LockIcon className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Bezel>
            </Tilt>
            <p className="mt-4 text-center text-xs text-muted/70">
              <span className="hidden md:inline">Hover the gift</span>
              <span className="md:hidden">Tap anywhere</span>
            </p>
          </div>
        </section>

        {/* Ticker */}
        <div className="relative overflow-hidden border-y border-white/6 py-5 [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]">
          <div className="marquee flex w-max gap-10 whitespace-nowrap">
            {[...TICKER, ...TICKER].map((t, i) => (
              <span
                key={i}
                className="flex items-center gap-10 text-sm uppercase tracking-[0.25em] text-muted"
              >
                {t}
                <SparkleIcon className="h-3.5 w-3.5 text-gold" />
              </span>
            ))}
          </div>
        </div>

        {/* How it works: asymmetric bento */}
        <section className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 md:py-36">
          <Reveal className="mb-12 flex flex-col items-start gap-4 md:mb-16">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="max-w-2xl text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">
              Three steps. <span className="font-display font-normal italic text-festive">Zero</span> peeking.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <Reveal className="md:col-span-7 md:row-span-2">
              <Bezel
                className="h-full"
                coreClassName="flex h-full flex-col justify-between gap-10 overflow-hidden p-8 sm:p-10"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson/15 text-crimson">
                    <LockIcon className="h-6 w-6" />
                  </span>
                  <span className="font-mono text-xs text-muted">01 / privacy</span>
                </div>
                <div className="relative flex justify-center py-4">
                  <CipherGraphic />
                </div>
                <div className="flex flex-col gap-3">
                  <h3 className="text-2xl font-medium tracking-tight sm:text-3xl">
                    Even the organizer is blindfolded.
                  </h3>
                  <p className="max-w-md leading-relaxed text-muted">
                    The person running the room manages dates and invites, but never sees who drew whom or
                    reads private notes.
                  </p>
                </div>
              </Bezel>
            </Reveal>

            {STEPS.slice(0, 2).map((s, i) => (
              <Reveal key={s.title} delay={120 * (i + 1)} className="md:col-span-5">
                <StepCard step={s} n={i + 1} />
              </Reveal>
            ))}

            <Reveal delay={120} className="md:col-span-12">
              <StepCard step={STEPS[2]} n={3} wide />
            </Reveal>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto w-full max-w-4xl px-4 pb-28 sm:px-6 md:pb-40">
          <Reveal>
            <Bezel coreClassName="relative flex flex-col items-center gap-8 overflow-hidden px-6 py-16 text-center sm:py-24">
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_100%,rgba(255,59,92,0.25),transparent)]"
              />
              <h2 className="relative text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">
                Ready when <span className="font-display font-normal italic text-festive">you</span> are.
              </h2>
              <p className="relative max-w-md text-muted">
                Sign in, create a room, and send the link to your team.
              </p>
              <div className="relative flex flex-col items-center gap-3 sm:flex-row">
                <Magnetic>
                  <PillLink href="/login">Start a room</PillLink>
                </Magnetic>
                {google && <GoogleSignIn />}
              </div>
            </Bezel>
          </Reveal>
        </section>

        <footer className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 pb-10 text-xs text-muted/70 sm:px-6">
          <span>Secret Santa</span>
          <span>Made for the holidays</span>
        </footer>
      </main>
    </>
  );
}

/** One-click Google sign-in; same server action as the login page. */
function GoogleSignIn() {
  return (
    <form action={signInWithSso}>
      <input type="hidden" name="provider" value="google" />
      <SubmitButton variant="ghost" icon={<ProviderGlyph id="google" />} pendingLabel="Redirecting…">
        Continue with Google
      </SubmitButton>
    </form>
  );
}

function PillLinkSmall() {
  return (
    <Link
      href="/login"
      className="group inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-[#07080d] transition-transform duration-500 ease-spring hover:scale-[1.03] active:scale-[0.97]"
    >
      Sign in
      <span className="transition-transform duration-500 ease-spring group-hover:translate-x-0.5">→</span>
    </Link>
  );
}

function StepCard({ step, n, wide = false }: { step: (typeof STEPS)[number]; n: number; wide?: boolean }) {
  const Icon = step.icon;
  return (
    <Bezel
      className="group h-full"
      coreClassName={`flex h-full gap-6 p-8 ${wide ? "flex-col sm:flex-row sm:items-center sm:justify-between" : "flex-col"}`}
    >
      <div className="flex items-center justify-between gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/6 text-gold transition-transform duration-700 ease-spring group-hover:-rotate-6 group-hover:scale-110">
          <Icon className="h-6 w-6" />
        </span>
        {!wide && <span className="font-mono text-xs text-muted">0{n + 1}</span>}
      </div>
      <div className={`flex flex-col gap-2 ${wide ? "sm:max-w-xl sm:flex-1" : ""}`}>
        <h3 className="text-xl font-medium tracking-tight">{step.title}</h3>
        <p className="leading-relaxed text-muted">{step.body}</p>
      </div>
      {wide && <span className="hidden font-mono text-xs text-muted sm:block">0{n + 1}</span>}
    </Bezel>
  );
}

/** Animated "pairs are encrypted" visual: names scramble behind a lock. */
function CipherGraphic() {
  const rows = ["a7 f2 9c 1e", "3b •• d4 80", "e9 51 •• c2", "0f 6a 8d ••"];
  return (
    <div className="relative w-full max-w-sm">
      <div className="flex flex-col gap-2 font-mono text-sm text-muted/60">
        {rows.map((r, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-xl bg-white/3 px-4 py-2.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]"
          >
            <span className="tracking-[0.2em]">{r}</span>
            <span className="text-xs">→</span>
            <span className="tracking-[0.3em] text-foreground/40">••••••</span>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="float flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-b from-[#ff4d6a] to-[#8f0b22] text-white shadow-[0_20px_60px_-10px_rgba(255,59,92,0.8),inset_0_1px_0_rgba(255,255,255,0.35)]">
          <LockIcon className="h-9 w-9" />
        </span>
      </div>
    </div>
  );
}
