import Link from "next/link";
import { GiftIcon } from "@/components/graphics";
import { Bezel, Eyebrow, IslandNav, PillLink } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <IslandNav>
        <Link
          href="/"
          className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-muted transition-colors hover:bg-[#fff5e6]/[0.06] hover:text-foreground"
        >
          Home
        </Link>
      </IslandNav>

      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 pb-16 pt-28 sm:px-6">
        <Bezel coreClassName="flex flex-col items-center gap-6 px-6 py-12 text-center sm:px-10">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff5e6]/[0.06] text-gold shadow-[inset_0_0_0_1px_rgba(250,224,168,0.18)]">
            <GiftIcon className="h-7 w-7" />
          </span>
          <Eyebrow tone="crimson">Page not found</Eyebrow>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Lost in the <span className="font-display font-normal italic text-festive">snow</span>
            </h1>
            <p className="text-sm leading-relaxed text-muted">
              This invite link or page doesn&apos;t exist anymore. Double-check the link from your group chat
              or head back home.
            </p>
          </div>
          <PillLink href="/" variant="primary">
            Back to home
          </PillLink>
        </Bezel>
      </main>
    </>
  );
}
