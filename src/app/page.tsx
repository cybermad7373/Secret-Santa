import Link from "next/link";
import { auth, signOut, ssoProviders } from "@/server/auth";
import { signInWithSso } from "@/app/login/actions";
import { DemoCodeChip } from "@/components/demo-code-chip";
import { FaqAccordion } from "@/components/faq-accordion";
import { Reveal } from "@/components/fx/reveal";
import { HeroShowcase } from "@/components/hero-showcase";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { ProviderGlyph } from "@/components/provider-glyph";
import { StepsCarousel } from "@/components/steps-carousel";
import { SubmitButton } from "@/components/submit-button";
import {
  ArrowIcon,
  EyeOffIcon,
  GiftIcon,
  KeyIcon,
  LogoMark,
  QrCodeArt,
  UsersIcon,
} from "@/components/graphics";
import { Eyebrow, IslandNav, PillLink } from "@/components/ui";

async function doSignOut() {
  "use server";
  await signOut({ redirectTo: "/login" });
}

const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#faq", label: "FAQ" },
];

const HIGHLIGHTS = [
  {
    icon: EyeOffIcon,
    title: "Host stays blind",
    body: "Track who joined and who's ready without ever seeing anyone's match.",
  },
  {
    icon: UsersIcon,
    title: "Smart exclusions",
    body: "Skip couples, roommates, or repeat matches from last year.",
  },
  {
    icon: KeyIcon,
    title: "Private sign-in",
    body: "One-tap Google sign-in or a single-use email link tied to your browser.",
  },
  {
    icon: GiftIcon,
    title: "Drop-out safe",
    body: "If a friend bails early, only the affected pair is quietly reconnected.",
  },
];

const FAQS = [
  {
    q: "Can the host see who drew whom?",
    a: "Never. Matches are encrypted on the server with separate host and player views. Even the friend running the room only sees their own match.",
  },
  {
    q: "How do my friends join?",
    a: "Drop the invite link in your group chat, flash the QR code, or send the short room code. Everyone joins from their phone in seconds.",
  },
  {
    q: "Can we prevent couples or repeat pairs?",
    a: "Yes. Add exclusion pairs before drawing names and the pairing engine respects every rule automatically.",
  },
  {
    q: "What if someone drops out after the draw?",
    a: "Remove them before gift drop and only the two affected friends are reconnected — everyone else's secret stays untouched.",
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
        <span className="hidden max-w-[180px] truncate text-xs text-muted sm:inline">{email}</span>
        <form action={doSignOut}>
          <button
            type="submit"
            className="glass h-9 cursor-pointer rounded-full px-4 text-xs font-medium text-foreground transition-transform active:scale-95"
          >
            Sign out
          </button>
        </form>
      </IslandNav>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6 sm:py-16">
        <header className="rise space-y-2">
          <Eyebrow>Your account</Eyebrow>
          <h1 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
            My <span className="font-display font-normal italic text-gradient">rooms</span>
          </h1>
          <p className="truncate text-sm text-muted">{email}</p>
        </header>

        <Reveal delay={100}>
          <section className="glass-strong flex flex-col items-center gap-6 rounded-3xl px-6 py-14 text-center sm:py-16">
            <span className="btn-sheen flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#fb7185] via-[#e11d48] to-[#9f1239] text-white shadow-[0_14px_34px_-10px_rgba(225,29,72,0.75)]">
              <GiftIcon className="h-7 w-7" />
            </span>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold tracking-tight">No rooms yet</h2>
              <p className="mx-auto max-w-xs text-sm leading-relaxed text-muted">
                Open an invite link or scan a QR code from your friends and your room will show up right here.
              </p>
            </div>
            <div className="grid w-full max-w-lg grid-cols-1 gap-2.5 pt-2 text-left sm:grid-cols-3">
              {[
                { n: "01", text: "Open invite link" },
                { n: "02", text: "Add your wishlist" },
                { n: "03", text: "Reveal your match" },
              ].map((s) => (
                <div key={s.n} className="rounded-2xl bg-white/[0.04] px-4 py-3">
                  <span className="font-mono text-[10px] text-gold">{s.n}</span>
                  <p className="mt-0.5 text-xs font-medium text-foreground">{s.text}</p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>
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
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#f8f6f2] px-4 text-[13px] font-medium text-[#09090b] transition-transform active:scale-95"
        >
          Sign in
          <ArrowIcon className="h-3.5 w-3.5" />
        </Link>
      </IslandNav>

      <main className="flex-1">
        {/* Mobile-first Hero: crisp copy + interactive 3D flip card right in view */}
        <section className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-10 px-4 pb-16 pt-10 sm:px-6 md:grid-cols-12 md:gap-10 md:py-20">
          <div className="flex flex-col items-center gap-5 text-center md:col-span-6 md:items-start md:text-left">
            <div className="rise">
              <Eyebrow>Built for mobile &amp; friends</Eyebrow>
            </div>

            <h1
              className="rise text-[clamp(2.5rem,11vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-foreground"
              style={{ ["--d" as string]: "60ms" }}
            >
              Same group chat. <span className="font-display font-normal italic text-gradient">Secret</span>{" "}
              gifts.
            </h1>

            <p
              className="rise max-w-md text-[15px] leading-relaxed text-muted sm:text-base"
              style={{ ["--d" as string]: "120ms" }}
            >
              Draw names without paper slips or spoilers. Share a link, drop wishlists, and flip to reveal
              your match on dinner night.
            </p>

            <div
              className="rise flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row"
              style={{ ["--d" as string]: "180ms" }}
            >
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
          </div>

          <div className="rise md:col-span-6" style={{ ["--d" as string]: "140ms" }}>
            <HeroShowcase />
          </div>
        </section>

        {/* How it works — swipeable snap carousel on mobile, 4-col grid on desktop */}
        <section
          id="how-it-works"
          className="mx-auto w-full max-w-5xl scroll-mt-20 px-4 py-14 sm:px-6 md:py-20"
        >
          <Reveal className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-crimson">How it works</p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] sm:text-4xl">
                Swipe through the night.
              </h2>
            </div>
            <span className="text-xs text-subtle sm:hidden">Swipe →</span>
          </Reveal>
          <Reveal delay={60}>
            <StepsCarousel />
          </Reveal>
        </section>

        {/* Features + QR card */}
        <section id="features" className="mx-auto w-full max-w-5xl scroll-mt-20 px-4 py-14 sm:px-6 md:py-20">
          <Reveal className="mb-8 space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold">Features</p>
            <h2 className="text-2xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Everything your group needs.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 50}>
                  <div className="glass flex h-full flex-col gap-3 rounded-3xl p-5 transition-transform duration-200 active:scale-[0.98]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.07] text-foreground">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-muted">{item.body}</p>
                  </div>
                </Reveal>
              );
            })}

            {/* QR invite card spanning 2 cols on desktop */}
            <Reveal delay={180} className="sm:col-span-2">
              <div className="glass-strong flex h-full flex-col items-start justify-between gap-5 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                    Instant join
                  </p>
                  <h3 className="text-xl font-semibold tracking-tight text-foreground">
                    Drop a code in the group chat.
                  </h3>
                  <p className="max-w-sm text-sm text-muted">
                    Friends tap the link, scan the QR, or type the short code — zero app install required.
                  </p>
                  <div className="pt-1">
                    <DemoCodeChip code="HOLLY-8R" />
                  </div>
                </div>
                <div className="shrink-0 rounded-2xl bg-white/[0.06] p-2">
                  <QrCodeArt className="h-24 w-24" />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Smooth FAQ */}
        <section id="faq" className="mx-auto w-full max-w-3xl scroll-mt-20 px-4 py-14 sm:px-6 md:py-20">
          <Reveal className="mb-6 text-center sm:mb-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">FAQ</p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] sm:text-4xl">Quick answers.</h2>
          </Reveal>
          <Reveal delay={60}>
            <FaqAccordion items={FAQS} />
          </Reveal>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto w-full max-w-3xl px-4 pb-20 pt-8 sm:px-6">
          <Reveal>
            <div className="glass-strong relative flex flex-col items-center gap-5 overflow-hidden rounded-3xl px-6 py-12 text-center sm:py-16">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[radial-gradient(60%_100%_at_50%_100%,rgba(225,29,72,0.28),transparent)]"
              />
              <h2 className="relative text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">
                Ready for <span className="font-display font-normal italic text-gradient">gift night?</span>
              </h2>
              <p className="relative max-w-sm text-sm text-muted">
                Start your circle in under a minute and keep every match secret until reveal.
              </p>
              <div className="relative flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <PillLink href="/login" variant="primary">
                  Start a room
                </PillLink>
                {google && <GoogleSignIn />}
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] py-8">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 text-xs text-subtle sm:px-6">
          <div className="flex items-center gap-2 text-muted">
            <LogoMark className="h-4 w-4" />
            <span>Secret Santa</span>
          </div>
          <Link href="/login" className="hover:text-foreground">
            Sign in
          </Link>
        </div>
      </footer>
      <MobileCtaBar />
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
