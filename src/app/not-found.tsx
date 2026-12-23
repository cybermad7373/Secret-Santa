import Link from "next/link";
import { IslandNav, PillLink } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <IslandNav>
        <Link href="/" className="text-sm text-muted transition-colors hover:text-foreground">
          Home
        </Link>
      </IslandNav>

      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-16">
        <div className="card flex flex-col items-start gap-4 p-8">
          <span className="font-mono text-xs text-subtle">404</span>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Page not found</h1>
          <p className="text-sm leading-relaxed text-muted">
            This link may be outdated or mistyped. Check the link from your group chat or return home.
          </p>
          <PillLink href="/" variant="primary">
            Back to home
          </PillLink>
        </div>
      </main>
    </>
  );
}
