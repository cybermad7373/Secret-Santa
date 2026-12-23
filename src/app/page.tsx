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
  { href: "#how-we-play", label: "How we play" },
  { href: "#why-its-fun", label: "Why it's fun" },
  { href: "#for-the-host", label: "For the host" },
  { href: "#faq", label: "FAQ" },
];

const NO_MORE = [
  {
    title: "No more folded paper chits",
    body: "No lost slips under the couch, no squinting at handwriting, and nobody accidentally pulling their own name twice.",
    tag: "Instant draw",
  },
  {
    title: "No more spoiled friend",
    body: "Someone always gets stuck playing organizer and knowing everyone's match. Not this year — the host plays blind too.",
    tag: "Zero spoilers",
  },
  {
    title: "No more awkward last-minute gifts",
    body: "Everyone sneaks in snacks, sizes, links, and ‘please no scented candles’ notes that only their Santa can read.",
    tag: "Real wishlists",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Start a circle & drop the link",
    desc: "Paste the link or QR code straight into your WhatsApp, iMessage, or Discord group chat. Takes thirty seconds.",
    icon: QrIcon,
  },
  {
    num: "02",
    title: "Everyone adds their hints",
    desc: "Favorite snacks, hoodie size, allergies, and dream links. Only the person who draws them will ever see it.",
    icon: UsersIcon,
  },
  {
    num: "03",
    title: "Draw in secret, play blind",
    desc: "When everyone's in, draw the names. No couples paired, no repeat pairs — and the host still gets to be surprised.",
    icon: ShuffleIcon,
  },
  {
    num: "04",
    title: "Drop, guess & unmask together",
    desc: "Trade gifts on dinner night, try guessing who had your name, and reveal every pairing in one laugh-out-loud moment.",
    icon: SparkleIcon,
  },
];

const FRIEND_RING = [
  { name: "Maya", initials: "ML", bg: "from-[#f43f5e] to-[#9f1239]" },
  { name: "Arjun", initials: "AR", bg: "from-[#f0c472] to-[#b87320]" },
  { name: "Priya", initials: "PN", bg: "from-[#34d399] to-[#0f766e]" },
  { name: "Devon", initials: "DC", bg: "from-[#a78bfa] to-[#5b21b6]" },
  { name: "Chloe", initials: "CP", bg: "from-[#fb923c] to-[#c2410c]" },
  { name: "Sam", initials: "SR", bg: "from-[#38bdf8] to-[#0369a1]" },
];

const FAQS = [
  {
    q: "Can the friend who sets it up really not peek?",
    a: "Nope — not even a little. Matches are drawn and sealed on the server with separate host and player views. Your organizer friend can nudge people who haven't checked their match yet, without ever seeing who got whom.",
  },
  {
    q: "How do we get the whole group chat in?",
    a: "Just send the invite link, drop the QR code, or share the short 8-character room code. Friends sign in with Google or a quick one-time email link and pick their display name in seconds.",
  },
  {
    q: "Can we stop couples, roommates, or last year's pairs?",
    a: "Yes! Before you hit draw, add any pairs that shouldn't match (like dating couples or siblings). The draw respects every rule automatically, or lets you know cleanly if a rule can't be satisfied.",
  },
  {
    q: "What if someone bails after we already drew names?",
    a: "It happens. You can remove them before gift drop and the app gently reconnects just the two friends affected — nobody else's secret gets ruined or leaked.",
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
        <div className="hidden items-center gap-2 rounded-full bg-[#fff5e6]/[0.05] py-1 pl-1.5 pr-3 text-[12px] text-muted shadow-[inset_0_0_0_1px_rgba(255,240,220,0.09)] sm:flex">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#f75c74] to-[#9f1239] text-[11px] font-semibold text-white">
            {initial}
          </span>
          <span className="max-w-[180px] truncate">{email}</span>
        </div>
        <form action={doSignOut}>
          <button
            type="submit"
            className="cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium text-muted transition-colors duration-200 hover:bg-[#fff5e6]/[0.08] hover:text-foreground"
          >
            Sign out
          </button>
        </form>
      </IslandNav>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
        <header className="flex flex-col gap-3">
          <div className="rise">
            <Eyebrow tone="gold">Your circles</Eyebrow>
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
            Signed in as <span className="text-foreground/90">{email}</span>. Every friend circle you join
            will show up right here.
          </p>
        </header>

        <div
          className="rise grid grid-cols-1 gap-3 sm:grid-cols-3"
          style={{ ["--d" as string]: "160ms" }}
        >
          {[
            { label: "Circles joined", value: "0", meta: "Waiting on an invite", icon: GiftIcon, tone: "text-foreground" },
            { label: "Next gift night", value: "—", meta: "No reveal scheduled", icon: CalendarIcon, tone: "text-muted" },
            {
              label: "Secrets safe",
              value: "Locked",
              meta: "Signed in on this browser",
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
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff5e6]/[0.05] text-gold/85 shadow-[inset_0_0_0_1px_rgba(255,240,220,0.09)]">
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            );
          })}
        </div>

        <Reveal delay={200}>
          <Bezel coreClassName="flex flex-col items-center gap-7 px-6 py-16 text-center sm:px-10 sm:py-20">
            <div className="relative">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 scale-125 rounded-full bg-gold/12 blur-3xl"
              />
              <EmptyRoomsArt className="w-56 sm:w-64" />
            </div>

            <div className="flex max-w-md flex-col gap-2.5">
              <h2 className="text-2xl font-medium tracking-[-0.025em]">No friend circles yet</h2>
              <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
                Grab an invite link or scan the QR code from your group chat — your room, wishlist, and
                secret match will appear right here.
              </p>
            </div>

            <div className="grid w-full max-w-2xl grid-cols-1 gap-3 pt-4 text-left sm:grid-cols-3">
              {[
                { step: "01", title: "Tap your invite", body: "Open the link your friend drops in the chat." },
                { step: "02", title: "Add your hints", body: "Snacks, sizes, links, and ‘no thanks’ notes." },
                { step: "03", title: "Pull your name", body: "See who you got when the draw opens." },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl bg-[#fff5e6]/[0.03] p-4 shadow-[inset_0_0_0_1px_rgba(255,240,220,0.075)]"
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
          className="group inline-flex h-9 items-center gap-1.5 rounded-full bg-[#f8f2e7] px-4 text-[13px] font-medium text-[#140e0b] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-all duration-200 hover:bg-white active:scale-[0.97]"
        >
          Sign in
          <ArrowIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </IslandNav>

      <main className="flex flex-1 flex-col">
        {/* Hero: warm, personal, built for friends */}
        <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-14 px-4 pb-20 pt-28 sm:px-6 md:min-h-[calc(100dvh-2rem)] md:grid-cols-12 md:gap-10 md:pb-24 md:pt-28">
          <div className="flex flex-col gap-7 md:col-span-7">
            <div className="rise">
              <Eyebrow tone="gold">Made for your favorite people</Eyebrow>
            </div>

            <h1
              className="rise text-[clamp(2.9rem,7.2vw,5.75rem)] font-semibold leading-[0.94] tracking-[-0.045em] text-foreground"
              style={{ ["--d" as string]: "80ms" }}
            >
              Same group chat.{" "}
              <span className="font-display font-normal italic text-festive">Brand new</span> secrets.
            </h1>

            <p
              className="rise max-w-lg text-base leading-relaxed text-muted sm:text-lg"
              style={{ ["--d" as string]: "160ms" }}
            >
              Skip the folded paper chits and the one friend who gets stuck knowing everyone&apos;s match.
              Draw names in seconds, share wishlists your friends will actually love, and laugh your way
              to reveal night.
            </p>

            <div
              className="rise flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
              style={{ ["--d" as string]: "240ms" }}
            >
              <Magnetic>
                <PillLink href="/login" variant="primary">
                  Start your circle
                </PillLink>
              </Magnetic>
              {google ? (
                <GoogleSignIn />
              ) : (
                <PillLink href="#how-we-play" variant="ghost">
                  See how we play
                </PillLink>
              )}
            </div>

            <div
              className="rise flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2 text-[12.5px] text-subtle"
              style={{ ["--d" as string]: "320ms" }}
            >
              {["No peeking (even the host)", "Real wishlists", "Join in 10 seconds"].map((item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-pine/15 text-pine">
                    <CheckIcon className="h-2.5 w-2.5" />
                  </span>
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="rise md:col-span-5" style={{ ["--d" as string]: "180ms" }}>
            <Tilt max={4}>
              <HeroShowcase />
            </Tilt>
          </div>
        </section>

        {/* Relatable "Finally, no more..." strip */}
        <section className="border-y border-[#fff0dc]/[0.07] bg-[#fff5e6]/[0.015] py-14 sm:py-16">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {NO_MORE.map((item, idx) => (
                <Reveal key={item.title} delay={idx * 65}>
                  <div className="surface-card flex h-full flex-col justify-between gap-4 p-6">
                    <span className="w-fit rounded-full bg-gold/12 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-gold-bright">
                      {item.tag}
                    </span>
                    <div>
                      <h2 className="text-lg font-medium tracking-[-0.02em] text-foreground">
                        {item.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* How we play */}
        <section id="how-we-play" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6 md:py-28">
          <Reveal className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold">How we play</p>
              <h2 className="mt-2.5 text-3xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">
                Four steps to the{" "}
                <span className="font-display font-normal italic text-festive">best</span> night of
                December.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Set the date, share the link, and let the app handle the secrets so everyone just enjoys the
              party.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((phase, idx) => {
              const Icon = phase.icon;
              return (
                <Reveal key={phase.num} delay={idx * 60}>
                  <div className="surface-card group flex h-full flex-col justify-between gap-7 p-6 transition-transform duration-300 ease-spring hover:-translate-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff5e6]/[0.06] text-gold-bright shadow-[inset_0_0_0_1px_rgba(250,224,168,0.16)] transition-colors duration-300 group-hover:bg-crimson/18 group-hover:text-[#fda4af]">
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <span className="font-mono text-xs text-subtle">{phase.num}</span>
                    </div>
                    <div>
                      <h3 className="text-[16px] font-medium tracking-[-0.015em] text-foreground">
                        {phase.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{phase.desc}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Bento showcase */}
        <section id="why-its-fun" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pb-24 sm:px-6 md:pb-32">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Large Friend Circle Card */}
            <Reveal className="md:col-span-7 md:row-span-2">
              <Bezel
                className="h-full"
                coreClassName="flex h-full flex-col justify-between gap-10 overflow-hidden p-7 sm:p-9"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-crimson/15 text-[#fda4af] shadow-[inset_0_0_0_1px_rgba(244,63,94,0.3)]">
                    <ShieldCheckIcon className="h-5 w-5" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-pine/12 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-pine shadow-[inset_0_0_0_1px_rgba(52,211,153,0.28)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-pine" />
                    Host plays blind
                  </span>
                </div>

                {/* Cozy friend-circle pairing graphic */}
                <div className="mx-auto w-full max-w-md py-2">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {FRIEND_RING.map((friend) => (
                      <div
                        key={friend.name}
                        className="flex flex-col items-center gap-2 rounded-2xl bg-[#fff5e6]/[0.035] px-3 py-4 shadow-[inset_0_0_0_1px_rgba(255,240,220,0.075)]"
                      >
                        <span
                          className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br text-xs font-semibold text-white shadow-lg ${friend.bg}`}
                        >
                          {friend.initials}
                        </span>
                        <span className="text-[13px] font-medium text-foreground">{friend.name}</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#fff5e6]/[0.05] px-2 py-0.5 font-mono text-[10px] text-subtle">
                          <LockIcon className="h-2.5 w-2.5 text-gold" />→ secret
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <h3 className="text-2xl font-medium tracking-[-0.025em] sm:text-3xl">
                    The friend planning it gets to be surprised too.
                  </h3>
                  <p className="max-w-md text-sm leading-relaxed text-muted sm:text-[15px]">
                    No awkward spreadsheets. No sacrificing your own surprise just to run the draw. You
                    see who joined and who&apos;s ready — never who got whom.
                  </p>
                </div>
              </Bezel>
            </Reveal>

            {/* Group chat QR card */}
            <Reveal delay={80} className="md:col-span-5">
              <Bezel className="h-full" coreClassName="flex h-full flex-col justify-between gap-6 p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold">
                      Drop in the chat
                    </p>
                    <h3 className="mt-2 text-xl font-medium tracking-[-0.02em]">
                      One link. Everyone&apos;s in.
                    </h3>
                  </div>
                  <div className="shrink-0 rounded-2xl bg-[#fff5e6]/[0.06] p-1.5 shadow-[inset_0_0_0_1px_rgba(255,240,220,0.12)]">
                    <QrCodeArt className="h-16 w-16" />
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-muted">
                  Toss the link in WhatsApp, flash the QR at dinner, or send a short code anyone can type
                  on their phone.
                </p>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <DemoCodeChip code="HOLLY-8R" />
                  <span className="text-[11px] text-subtle">Click to copy</span>
                </div>
              </Bezel>
            </Reveal>

            {/* Wishlists card */}
            <Reveal delay={140} className="md:col-span-5">
              <Bezel className="h-full" coreClassName="flex h-full flex-col justify-between gap-6 p-7">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold">
                    Wishlists with personality
                  </p>
                  <h3 className="mt-2 text-xl font-medium tracking-[-0.02em]">
                    Actually buy what they want.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Add go-to snacks, sizes, allergies, dream links, and honest &ldquo;please no
                    more mugs&rdquo; notes.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { label: "Iced coffee kit", tone: "bg-[#fff5e6]/[0.06] text-foreground/90" },
                    { label: "No peanuts", tone: "bg-crimson/14 text-[#fda4af]" },
                    { label: "Hoodie: M", tone: "bg-gold/14 text-gold-bright" },
                    { label: "Vinyl records", tone: "bg-[#fff5e6]/[0.06] text-foreground/90" },
                    { label: "Under $35", tone: "bg-pine/14 text-pine" },
                  ].map((chip) => (
                    <span
                      key={chip.label}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-medium shadow-[inset_0_0_0_1px_rgba(255,240,220,0.09)] ${chip.tone}`}
                    >
                      {chip.label}
                    </span>
                  ))}
                </div>
              </Bezel>
            </Reveal>

            {/* Playful Clue / Guessing Night banner */}
            <Reveal delay={90} className="md:col-span-12">
              <Bezel coreClassName="grid grid-cols-1 items-center gap-8 p-7 sm:p-9 lg:grid-cols-12">
                <div className="flex flex-col gap-3 lg:col-span-6">
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold">
                    Best part of the night
                  </p>
                  <h3 className="text-2xl font-medium tracking-[-0.025em] sm:text-3xl">
                    Guess your Santa before the wrapping hits the floor.
                  </h3>
                  <p className="max-w-md text-sm leading-relaxed text-muted sm:text-[15px]">
                    After everyone drops their gift, lock in your guesses, see who actually knows your
                    vibe, and reveal every pairing together.
                  </p>
                </div>

                {/* Tactile paper clue note */}
                <div className="flex justify-center lg:col-span-6 lg:justify-end">
                  <div className="paper-tag w-full max-w-sm rotate-[-1.5deg] rounded-2xl p-5 transition-transform duration-300 ease-spring hover:rotate-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6a4b]">
                      A clue from your Santa
                    </p>
                    <p className="mt-2 font-display text-2xl italic leading-snug text-[#221510]">
                      &ldquo;I definitely know your go-to late-night takeout order.&rdquo;
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#2a1d17]/10 pt-3 text-[11px] font-medium text-[#7a5d47]">
                      <span>Guessing closes Friday · 8 PM</span>
                      <span className="text-[#a61533]">3 guesses left</span>
                    </div>
                  </div>
                </div>
              </Bezel>
            </Reveal>
          </div>
        </section>

        {/* Host reassurance strip */}
        <section id="for-the-host" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pb-24 sm:px-6">
          <Reveal>
            <Bezel coreClassName="grid grid-cols-1 divide-y divide-[#fff0dc]/[0.07] md:grid-cols-3 md:divide-x md:divide-y-0">
              {[
                {
                  icon: UsersIcon,
                  title: "Skip couples & repeats",
                  body: "Exclude partners, roommates, or last year's match with one tap before drawing names.",
                },
                {
                  icon: KeyIcon,
                  title: "Private, one-time sign-in",
                  body: "Sign in with Google or a quick browser-bound email link so nobody snoops from another phone.",
                },
                {
                  icon: EyeOffIcon,
                  title: "Stress-free drop-outs",
                  body: "If a friend can't make it last minute, reconnect just the affected pair without spoiling the rest.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex flex-col gap-3 p-7">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff5e6]/[0.05] text-gold shadow-[inset_0_0_0_1px_rgba(255,240,220,0.09)]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-[16px] font-medium tracking-[-0.015em]">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-muted">{item.body}</p>
                  </div>
                );
              })}
            </Bezel>
          </Reveal>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto w-full max-w-3xl scroll-mt-24 px-4 pb-24 sm:px-6 md:pb-32">
          <Reveal className="mb-10 text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold">FAQ</p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
              Quick answers before you start.
            </h2>
          </Reveal>

          <div className="flex flex-col gap-3">
            {FAQS.map((item, idx) => (
              <Reveal key={item.q} delay={idx * 45}>
                <details className="surface-card group overflow-hidden transition-colors duration-200 open:bg-[#fff5e6]/[0.055]">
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

        {/* Warm closing CTA */}
        <section className="mx-auto w-full max-w-5xl px-4 pb-24 sm:px-6 md:pb-32">
          <Reveal>
            <Bezel coreClassName="relative flex flex-col items-center gap-7 overflow-hidden px-6 py-16 text-center sm:px-12 sm:py-24">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_65%_at_50%_105%,rgba(214,40,72,0.28),transparent_70%),radial-gradient(45%_50%_at_50%_-5%,rgba(240,196,114,0.16),transparent_70%)]"
              />
              <span className="foil-badge relative rounded-full px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-gold-bright">
                Your turn to host
              </span>
              <h2 className="relative max-w-xl text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-6xl">
                The group chat is{" "}
                <span className="font-display font-normal italic text-festive">waiting.</span>
              </h2>
              <p className="relative max-w-md text-sm leading-relaxed text-muted sm:text-base">
                Start your circle in under a minute, send the link, and keep the surprise alive until
                reveal night.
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
        <footer className="border-t border-[#fff0dc]/[0.07] py-10">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-subtle sm:flex-row sm:px-6">
            <div className="flex items-center gap-2.5 text-foreground/85">
              <LogoMark className="h-5 w-5" />
              <span className="font-medium tracking-tight">Secret Santa</span>
              <span className="text-subtle">·</span>
              <span className="text-subtle">Made for good friends &amp; bad wrapping</span>
            </div>
            <div className="flex items-center gap-6">
              <Link href="#how-we-play" className="transition-colors hover:text-foreground">
                How we play
              </Link>
              <Link href="#why-its-fun" className="transition-colors hover:text-foreground">
                Why it&apos;s fun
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
