import Link from "next/link";
import { auth, signOut, ssoProviders } from "@/server/auth";
import { signInWithSso } from "@/app/login/actions";
import { DemoCodeChip } from "@/components/demo-code-chip";
import { Magnetic } from "@/components/fx/magnetic";
import { Reveal } from "@/components/fx/reveal";
import { Tilt } from "@/components/fx/tilt";
import { HeroShowcase } from "@/components/hero-showcase";
import { ProviderGlyph } from "@/components/provider-glyph";
import { SubmitButton } from "@/components/submit-button";
import {
  ArrowIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  EmptyRoomsArt,
  EyeOffIcon,
  GiftIcon,
  KeyIcon,
  LockIcon,
  LogoMark,
  QrCodeArt,
  QrIcon,
  ShieldCheckIcon,
  ShuffleIcon,
  SparkleIcon,
  UsersIcon,
} from "@/components/graphics";
import { Bezel, Eyebrow, IslandNav, PillLink } from "@/components/ui";

async function doSignOut() {
  "use server";
  await signOut({ redirectTo: "/login" });
}

const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#privacy", label: "Privacy" },
  { href: "#features", label: "Features" },
  { href: "#faq", label: "FAQ" },
];

const PHASES = [
  { num: "01", title: "Open room", desc: "Share link, QR or 8-char code", icon: QrIcon },
  { num: "02", title: "Lock roster", desc: "Freeze joins & set exclusions", icon: UsersIcon },
  { num: "03", title: "Secret draw", desc: "Encrypted server-side pairing", icon: ShuffleIcon },
  { num: "04", title: "Gift drop", desc: "Bring gifts & track collection", icon: GiftIcon },
  { num: "05", title: "Guess & reveal", desc: "Unmask Santas together", icon: SparkleIcon },
];

const FAQS = [
  {
    q: "Can the organizer really not see who drew whom?",
    a: "Correct. Pairings are generated and encrypted on the server with strict role separation. Even if the organizer participates, they only see their own match and aggregate room progress — never anyone else's receiver or wishlist.",
  },
  {
    q: "How do coworkers or friends join a room?",
    a: "Share a join link, display a printable QR code, or send the 8-character room code (free of look-alike characters like 0/O/1/I). Everyone signs in with SSO or a single-use magic link.",
  },
  {
    q: "Can we prevent couples, managers, or last year's pairs?",
    a: "Yes. Add exclusion pairs before running the draw. The assignment engine guarantees no self-matches and respects every exclusion rule, or tells the organizer cleanly if a set of rules conflicts.",
  },
  {
    q: "What happens if someone withdraws after the draw?",
    a: "The organizer can withdraw a participant before gift drop. The system splices their giver and receiver back together with minimal disruption, notifies only affected people, and asks them to re-acknowledge their updated match.",
  },
];

export default async function HomePage() {
  const session = await auth();
  if (!session?.user) return <Landing google={ssoProviders().some((p) => p.id === "google")} />;

  const email = session.user.email ?? "Signed in";
  const initial = email.trim().charAt(0).toUpperCase() || "S";

  return (
    <>
      <IslandNav>
        <div className="hidden items-center gap-2 rounded-full bg-white/[0.04] py-1 pl-1.5 pr-3 text-[12px] text-muted shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] sm:flex">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#fb7185] to-[#9f1239] text-[11px] font-semibold text-white">
            {initial}
          </span>
          <span className="max-w-[180px] truncate">{email}</span>
        </div>
        <form action={doSignOut}>
          <button
            type="submit"
            className="cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium text-muted transition-colors duration-200 hover:bg-white/[0.07] hover:text-foreground"
          >
            Sign out
          </button>
        </form>
      </IslandNav>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
        {/* Header */}
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3">
            <div className="rise">
              <Eyebrow>Workspace</Eyebrow>
            </div>
            <h1
              className="rise text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-6xl"
              style={{ ["--d" as string]: "60ms" }}
            >
              My <span className="font-display font-normal italic text-festive">rooms</span>
            </h1>
            <p
              className="rise max-w-md text-sm text-muted sm:text-[15px]"
              style={{ ["--d" as string]: "120ms" }}
            >
              Signed in as <span className="text-foreground/90">{email}</span>. All active gift exchanges
              appear here.
            </p>
          </div>
        </header>

        {/* Quick stats bar */}
        <div
          className="rise grid grid-cols-1 gap-3 sm:grid-cols-3"
          style={{ ["--d" as string]: "160ms" }}
        >
          {[
            { label: "Active rooms", value: "0", meta: "Ready to join", icon: GiftIcon, tone: "text-foreground" },
            { label: "Next reveal", value: "—", meta: "No upcoming date", icon: CalendarIcon, tone: "text-muted" },
            {
              label: "Privacy status",
              value: "Verified",
              meta: "Browser-bound session",
              icon: ShieldCheckIcon,
              tone: "text-pine",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="surface-card flex items-center justify-between gap-4 px-5 py-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-subtle">
                    {item.label}
                  </p>
                  <p className={`mt-1 font-mono text-xl font-semibold tracking-tight ${item.tone}`}>
                    {item.value}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{item.meta}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.045] text-muted shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            );
          })}
        </div>

        {/* Empty state card */}
        <Reveal delay={200}>
          <Bezel coreClassName="flex flex-col items-center gap-7 px-6 py-16 text-center sm:px-10 sm:py-20">
            <div className="relative">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 scale-125 rounded-full bg-crimson/15 blur-3xl"
              />
              <EmptyRoomsArt className="w-56 sm:w-64" />
            </div>

            <div className="flex max-w-md flex-col gap-2.5">
              <h2 className="text-2xl font-medium tracking-[-0.025em]">No rooms joined yet</h2>
              <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
                When an organizer invites you to a holiday exchange, open their invite link or scan the QR
                code and the room will appear right here.
              </p>
            </div>

            <div className="grid w-full max-w-2xl grid-cols-1 gap-3 pt-4 text-left sm:grid-cols-3">
              {[
                { step: "01", title: "Open an invite", body: "Tap a room link or scan the team QR code." },
                { step: "02", title: "Add your wishlist", body: "Share likes, sizes, allergies, and links." },
                { step: "03", title: "Unseal your match", body: "See who you draw when the room locks." },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl bg-white/[0.025] p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.065)]"
                >
                  <span className="font-mono text-[11px] text-gold">{s.step}</span>
                  <h3 className="mt-2 text-sm font-medium text-foreground">{s.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{s.body}</p>
                </div>
              ))}
            </div>
          </Bezel>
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
          className="group inline-flex h-9 items-center gap-1.5 rounded-full bg-[#f7f5f0] px-4 text-[13px] font-medium text-[#08080c] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] transition-all duration-200 hover:bg-white active:scale-[0.97]"
        >
          Sign in
          <ArrowIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </IslandNav>

      <main className="flex flex-1 flex-col">
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-14 px-4 pb-20 pt-28 sm:px-6 md:min-h-[calc(100dvh-2rem)] md:grid-cols-12 md:gap-10 md:pb-24 md:pt-28">
          <div className="flex flex-col gap-7 md:col-span-7">
            <div className="rise">
              <Eyebrow tone="pine">Zero-knowledge holiday exchange</Eyebrow>
            </div>

            <h1
              className="rise text-[clamp(2.9rem,7.2vw,5.75rem)] font-semibold leading-[0.94] tracking-[-0.045em] text-foreground"
              style={{ ["--d" as string]: "80ms" }}
            >
              The gift is the{" "}
              <span className="font-display font-normal italic text-festive">only</span> surprise.
            </h1>

            <p
              className="rise max-w-lg text-base leading-relaxed text-muted sm:text-lg"
              style={{ ["--d" as string]: "160ms" }}
            >
              Run your office Secret Santa with cryptographic privacy. Everyone sees only who they give
              to — not even the organizer can peek.
            </p>

            <div
              className="rise flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
              style={{ ["--d" as string]: "240ms" }}
            >
              <Magnetic>
                <PillLink href="/login" variant="primary">
                  Get started
                </PillLink>
              </Magnetic>
              {google ? (
                <GoogleSignIn />
              ) : (
                <PillLink href="#how-it-works" variant="ghost">
                  See how it works
                </PillLink>
              )}
            </div>

            {/* Subtle trust proof row */}
            <div
              className="rise flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2 text-[12px] text-subtle"
              style={{ ["--d" as string]: "320ms" }}
            >
              {[
                "No peeking by design",
                "Encrypted pairings",
                "QR & room code join",
              ].map((item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-pine/12 text-pine">
                    <CheckIcon className="h-2.5 w-2.5" />
                  </span>
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="rise md:col-span-5" style={{ ["--d" as string]: "200ms" }}>
            <Tilt max={5}>
              <HeroShowcase />
            </Tilt>
          </div>
        </section>

        {/* Lifecycle Strip */}
        <section
          id="how-it-works"
          className="scroll-mt-24 border-y border-white/[0.06] bg-white/[0.012] py-14 sm:py-16"
        >
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <Reveal className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold">
                  The lifecycle
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                  From invite link to reveal night.
                </h2>
              </div>
              <p className="max-w-sm text-sm text-muted">
                Every transition is automatic, auditable, and designed to keep the secret intact.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {PHASES.map((phase, idx) => {
                const Icon = phase.icon;
                return (
                  <Reveal key={phase.num} delay={idx * 55}>
                    <div className="surface-card group flex h-full flex-col justify-between gap-6 p-5 transition-transform duration-300 ease-spring hover:-translate-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05] text-foreground/85 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition-colors duration-300 group-hover:bg-crimson/15 group-hover:text-crimson">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="font-mono text-[11px] text-subtle">{phase.num}</span>
                      </div>
                      <div>
                        <h3 className="text-[15px] font-medium tracking-[-0.015em] text-foreground">
                          {phase.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-muted">{phase.desc}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Flagship Bento Grid */}
        <section id="privacy" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6 md:py-32">
          <Reveal className="mb-12 flex flex-col items-start gap-4 md:mb-14">
            <Eyebrow tone="gold">Built for real teams</Eyebrow>
            <h2 className="max-w-2xl text-3xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-5xl">
              Privacy that holds up.{" "}
              <span className="font-display font-normal italic text-festive">Craft</span> you can feel.
            </h2>
          </Reveal>

          <div id="features" className="grid scroll-mt-24 grid-cols-1 gap-5 md:grid-cols-12">
            {/* Primary Privacy Card */}
            <Reveal className="md:col-span-7 md:row-span-2">
              <Bezel
                className="h-full"
                coreClassName="flex h-full flex-col justify-between gap-10 overflow-hidden p-7 sm:p-9"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-crimson/14 text-crimson shadow-[inset_0_0_0_1px_rgba(244,63,94,0.28)]">
                    <ShieldCheckIcon className="h-5 w-5" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-pine/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-pine shadow-[inset_0_0_0_1px_rgba(52,211,153,0.25)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-pine" />
                    Zero peeking
                  </span>
                </div>

                {/* Encrypted Pairing Matrix Visual */}
                <div className="relative mx-auto w-full max-w-md py-2">
                  <div className="flex flex-col gap-2.5 font-mono text-xs sm:text-[13px]">
                    {[
                      { from: "slot_01", hash: "7f 3a •• 9c", to: "sealed" },
                      { from: "slot_02", hash: "b4 •• 18 e2", to: "sealed" },
                      { from: "slot_03", hash: "d9 60 4e ••", to: "sealed" },
                      { from: "slot_04", hash: "•• 82 f1 0a", to: "sealed" },
                    ].map((row, idx) => (
                      <div
                        key={row.from}
                        className={`flex items-center justify-between rounded-xl px-4 py-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.065)] ${
                          idx === 1 ? "bg-white/[0.05]" : "bg-white/[0.025]"
                        }`}
                      >
                        <span className="text-muted">{row.from}</span>
                        <span className="tracking-[0.16em] text-subtle">{row.hash}</span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-foreground/75">
                          <LockIcon className="h-3 w-3 text-gold" />
                          {row.to}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0b0c12] to-transparent"
                  />
                </div>

                <div className="flex flex-col gap-2.5">
                  <h3 className="text-2xl font-medium tracking-[-0.025em] sm:text-3xl">
                    Even the organizer is blindfolded.
                  </h3>
                  <p className="max-w-md text-sm leading-relaxed text-muted sm:text-[15px]">
                    Run dates, track acknowledgements, and manage withdrawals without ever seeing who
                    drew whom or reading anyone&apos;s private wishlist.
                  </p>
                </div>
              </Bezel>
            </Reveal>

            {/* QR & Instant Join Card */}
            <Reveal delay={80} className="md:col-span-5">
              <Bezel className="h-full" coreClassName="flex h-full flex-col justify-between gap-6 p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-subtle">
                      Effortless onboarding
                    </p>
                    <h3 className="mt-2 text-xl font-medium tracking-[-0.02em]">
                      Join by link, QR, or code.
                    </h3>
                  </div>
                  <div className="shrink-0 rounded-2xl bg-white/[0.05] p-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]">
                    <QrCodeArt className="h-16 w-16" />
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-muted">
                  Post the QR in Slack or on the kitchen whiteboard. Unambiguous 8-character codes keep
                  joining frictionless from any phone.
                </p>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <DemoCodeChip code="HN4K-8R2P" />
                  <span className="text-[11px] text-subtle">Click to copy</span>
                </div>
              </Bezel>
            </Reveal>

            {/* Wishlists & Exclusions Card */}
            <Reveal delay={140} className="md:col-span-5">
              <Bezel className="h-full" coreClassName="flex h-full flex-col justify-between gap-6 p-7">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-subtle">
                    Better gifting
                  </p>
                  <h3 className="mt-2 text-xl font-medium tracking-[-0.02em]">
                    Wishlists & smart exclusions.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Collect likes, dislikes, sizes, and allergies visible only to a person&apos;s Santa —
                    and rule out couples or repeat pairs cleanly.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { label: "Likes & dislikes", tone: "bg-white/[0.05] text-foreground/85" },
                    { label: "Allergies", tone: "bg-crimson/12 text-[#fda4af]" },
                    { label: "No couples", tone: "bg-gold/12 text-gold-bright" },
                    { label: "Sizes", tone: "bg-white/[0.05] text-foreground/85" },
                    { label: "Budget guard", tone: "bg-pine/12 text-pine" },
                  ].map((chip) => (
                    <span
                      key={chip.label}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-medium shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] ${chip.tone}`}
                    >
                      {chip.label}
                    </span>
                  ))}
                </div>
              </Bezel>
            </Reveal>

            {/* Bottom Wide Security Strip */}
            <Reveal delay={100} className="md:col-span-12">
              <Bezel coreClassName="grid grid-cols-1 divide-y divide-white/[0.06] md:grid-cols-3 md:divide-x md:divide-y-0">
                {[
                  {
                    icon: KeyIcon,
                    title: "Browser-bound magic links",
                    body: "Single-use sign-in links expire in 10 minutes and only work in the browser that requested them.",
                  },
                  {
                    icon: EyeOffIcon,
                    title: "Role separation enforced",
                    body: "Organizer tools never unlock participant secrets. An admin who plays is treated identically to everyone else.",
                  },
                  {
                    icon: GiftIcon,
                    title: "Built for drop day & reveal",
                    body: "Confirm deliveries, let teammates guess their Santa, and unmask every pairing together when it is time.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex flex-col gap-3 p-7">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.045] text-gold shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="text-[16px] font-medium tracking-[-0.015em]">{item.title}</h3>
                      <p className="text-sm leading-relaxed text-muted">{item.body}</p>
                    </div>
                  );
                })}
              </Bezel>
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto w-full max-w-3xl scroll-mt-24 px-4 pb-24 sm:px-6 md:pb-32">
          <Reveal className="mb-10 text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-subtle">FAQ</p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
              Good questions. Clear answers.
            </h2>
          </Reveal>

          <div className="flex flex-col gap-3">
            {FAQS.map((item, idx) => (
              <Reveal key={item.q} delay={idx * 45}>
                <details className="surface-card group overflow-hidden transition-colors duration-200 open:bg-white/[0.04]">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left text-[15px] font-medium text-foreground">
                    <span>{item.q}</span>
                    <ChevronDownIcon className="accordion-chevron h-4 w-4 shrink-0 text-muted transition-transform duration-300 ease-spring" />
                  </summary>
                  <div className="px-6 pb-5 pt-0 text-sm leading-relaxed text-muted">{item.a}</div>
                </details>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto w-full max-w-5xl px-4 pb-24 sm:px-6 md:pb-32">
          <Reveal>
            <Bezel coreClassName="relative flex flex-col items-center gap-7 overflow-hidden px-6 py-16 text-center sm:px-12 sm:py-24">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_65%_at_50%_105%,rgba(225,29,72,0.26),transparent_70%),radial-gradient(40%_45%_at_50%_-5%,rgba(232,197,124,0.12),transparent_70%)]"
              />
              <span className="foil-badge relative rounded-full px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-gold-bright">
                Ready for the holidays
              </span>
              <h2 className="relative max-w-xl text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-6xl">
                Make this year&apos;s swap{" "}
                <span className="font-display font-normal italic text-festive">unforgettable.</span>
              </h2>
              <p className="relative max-w-md text-sm leading-relaxed text-muted sm:text-base">
                Sign in with SSO or a magic link, share your invite, and let the draw happen in the dark.
              </p>
              <div className="relative flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
                <Magnetic>
                  <PillLink href="/login" variant="primary">
                    Start a room
                  </PillLink>
                </Magnetic>
                {google && <GoogleSignIn />}
              </div>
            </Bezel>
          </Reveal>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/[0.06] py-10">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-subtle sm:flex-row sm:px-6">
            <div className="flex items-center gap-2.5 text-foreground/85">
              <LogoMark className="h-5 w-5" />
              <span className="font-medium tracking-tight">Secret Santa</span>
              <span className="text-subtle">·</span>
              <span className="text-subtle">Private by design</span>
            </div>
            <div className="flex items-center gap-6">
              <Link href="#how-it-works" className="transition-colors hover:text-foreground">
                How it works
              </Link>
              <Link href="#privacy" className="transition-colors hover:text-foreground">
                Privacy
              </Link>
              <Link href="/login" className="transition-colors hover:text-foreground">
                Sign in
              </Link>
            </div>
          </div>
        </footer>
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
