import Link from "next/link";
import { auth, signOut, ssoProviders } from "@/server/auth";
import { signInWithSso } from "@/app/login/actions";
import { DemoCodeChip } from "@/components/demo-code-chip";
import { HeroShowcase } from "@/components/hero-showcase";
import { ProviderGlyph } from "@/components/provider-glyph";
import { SubmitButton } from "@/components/submit-button";
import { ChevronDownIcon, EyeOffIcon, GiftIcon, KeyIcon, LogoMark, UsersIcon } from "@/components/graphics";
import { IslandNav, PillLink } from "@/components/ui";

async function doSignOut() {
  "use server";
  await signOut({ redirectTo: "/login" });
}

const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#details", label: "Details" },
  { href: "#faq", label: "FAQ" },
];

const STEPS = [
  {
    num: "01",
    title: "Create a room",
    body: "Set your dates and budget, then share the invite link, QR code, or short room code with your friends.",
  },
  {
    num: "02",
    title: "Collect wishlists",
    body: "Everyone adds likes, sizes, allergies, and links. Only the person who draws them can see it.",
  },
  {
    num: "03",
    title: "Draw and reveal",
    body: "Names are paired privately on the server. Nobody — including the host — sees who gives to whom until reveal day.",
  },
];

const DETAILS = [
  {
    icon: EyeOffIcon,
    title: "No spoilers for the host",
    body: "The organizer manages invites and deadlines without seeing any pairings or private wishlists.",
  },
  {
    icon: UsersIcon,
    title: "Exclude pairs cleanly",
    body: "Prevent couples, roommates, or last year's matches from drawing each other before running the draw.",
  },
  {
    icon: KeyIcon,
    title: "Simple, secure sign-in",
    body: "Join with Google or a single-use email link bound to the browser that requested it.",
  },
  {
    icon: GiftIcon,
    title: "Handles last-minute changes",
    body: "If someone drops out before gift drop, only the affected pair is quietly reconnected.",
  },
];

const FAQS = [
  {
    q: "Can the person creating the room see who drew whom?",
    a: "No. Pairings are generated and encrypted on the server with separate host and participant views. Hosts only see who has joined and acknowledged their match.",
  },
  {
    q: "How do friends join?",
    a: "Share the room link, display the QR code, or send the 8-character code. Everyone signs in and picks a display name.",
  },
  {
    q: "Can we prevent couples or repeat matches?",
    a: "Yes. Add exclusion pairs before running the draw and the assignment respects every rule automatically.",
  },
  {
    q: "What if someone drops out after the draw?",
    a: "The host can withdraw them before gift drop. The app reconnects only the two affected friends without exposing anyone else's match.",
  },
];

export default async function HomePage() {
  const session = await auth();
  if (!session?.user) {
    return <Landing google={ssoProviders().some((p) => p.id === "google")} />;
  }

  const email = session.user.email ?? "Signed in";

  return (
    <>
      <IslandNav>
        <span className="hidden max-w-[200px] truncate text-xs text-muted sm:inline">{email}</span>
        <form action={doSignOut}>
          <button
            type="submit"
            className="h-9 cursor-pointer rounded-lg border border-white/10 px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-white/[0.06]"
          >
            Sign out
          </button>
        </form>
      </IslandNav>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16">
        <header className="flex flex-col gap-1.5 border-b border-white/[0.07] pb-6">
          <h1 className="text-3xl font-semibold tracking-tight">My rooms</h1>
          <p className="text-sm text-muted">Friend exchanges you join will appear here.</p>
        </header>

        <section className="card flex flex-col items-start gap-5 p-8 sm:p-10">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-muted">
            <GiftIcon className="h-5 w-5" />
          </span>
          <div className="max-w-md space-y-1.5">
            <h2 className="text-lg font-medium text-foreground">No rooms yet</h2>
            <p className="text-sm leading-relaxed text-muted">
              Open an invite link or scan a QR code from a friend to join your first Secret Santa room.
            </p>
          </div>

          <div className="grid w-full grid-cols-1 gap-4 border-t border-white/[0.06] pt-6 sm:grid-cols-3">
            {[
              { n: "01", text: "Open your friend's invite link or QR code." },
              { n: "02", text: "Pick a display name and add your wishlist." },
              { n: "03", text: "Check back once the draw runs to see your match." },
            ].map((s) => (
              <div key={s.n} className="space-y-1">
                <span className="font-mono text-xs text-subtle">{s.n}</span>
                <p className="text-sm text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

function Landing({ google }: { google: boolean }) {
  return (
    <>
      <IslandNav links={NAV_LINKS}>
        <Link
          href="/login"
          className="inline-flex h-9 items-center rounded-lg border border-white/10 bg-white/[0.04] px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.09]"
        >
          Sign in
        </Link>
      </IslandNav>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-12 md:gap-10 md:py-24">
          <div className="flex flex-col gap-6 md:col-span-6">
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-foreground sm:text-5xl">
              Secret Santa for friends, without the spoilers.
            </h1>
            <p className="max-w-md text-base leading-relaxed text-muted">
              Skip paper slips and spreadsheets. Share one link, collect wishlists privately, and draw names
              where even the host stays surprised.
            </p>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <PillLink href="/login" variant="primary">
                Get started
              </PillLink>
              {google ? (
                <GoogleSignIn />
              ) : (
                <PillLink href="#how-it-works" variant="ghost">
                  How it works
                </PillLink>
              )}
            </div>
            <div className="flex items-center gap-3 pt-2 text-xs text-subtle">
              <span>Try sample room code</span>
              <DemoCodeChip code="HOLLY-8R" />
            </div>
          </div>

          <div className="md:col-span-6">
            <HeroShowcase />
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-t border-white/[0.07]">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-subtle">How it works</h2>
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
              {STEPS.map((step) => (
                <div key={step.num} className="flex flex-col gap-2">
                  <span className="font-mono text-xs text-subtle">{step.num}</span>
                  <h3 className="text-lg font-medium tracking-tight text-foreground">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-muted">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Details */}
        <section id="details" className="scroll-mt-20 border-t border-white/[0.07]">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-subtle">
              Built for small groups
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {DETAILS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="card flex gap-4 p-6">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.02] text-muted">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="space-y-1.5">
                      <h3 className="text-[15px] font-medium text-foreground">{item.title}</h3>
                      <p className="text-sm leading-relaxed text-muted">{item.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 border-t border-white/[0.07]">
          <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-subtle">FAQ</h2>
            <div className="mt-6 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {FAQS.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 text-left text-[15px] font-medium text-foreground">
                    <span>{item.q}</span>
                    <ChevronDownIcon className="accordion-chevron h-4 w-4 shrink-0 text-subtle transition-transform duration-150" />
                  </summary>
                  <p className="pb-5 text-sm leading-relaxed text-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="border-t border-white/[0.07]">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-start justify-between gap-6 px-4 py-16 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Ready to start a room?
              </h2>
              <p className="mt-1 text-sm text-muted">Sign in and share the invite link with your friends.</p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <PillLink href="/login" variant="primary">
                Get started
              </PillLink>
              {google && <GoogleSignIn />}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.07] py-8">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 text-xs text-subtle sm:px-6">
          <div className="flex items-center gap-2 text-muted">
            <LogoMark className="h-4 w-4" />
            <span>Secret Santa</span>
          </div>
          <Link href="/login" className="transition-colors hover:text-foreground">
            Sign in
          </Link>
        </div>
      </footer>
    </>
  );
}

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
