"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Card, Label, buttonPrimary, buttonSmall } from "./ui";

/**
 * Every way an organizer can invite people: link, QR, room code, the phone's
 * share sheet, WhatsApp, email, SMS and a printable poster.
 */
export function SharePanel({
  roomName,
  joinUrl,
  joinCodeUrl,
  code,
  qrPng,
  posterHref,
}: {
  roomName: string;
  joinUrl: string;
  /** Page where people type the code, e.g. https://app/join */
  joinCodeUrl: string;
  /** Display form, "ABCD-EFGH". */
  code: string;
  /** PNG data URL rendered on our server. */
  qrPng: string;
  posterHref: string;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const message = `Join our Secret Santa "${roomName}"! Tap ${joinUrl} or enter code ${code} at ${joinCodeUrl}`;

  async function copy(what: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied((c) => (c === what ? null : c)), 2000);
    } catch {
      window.prompt("Copy this:", text);
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title: `Secret Santa: ${roomName}`, text: message, url: joinUrl });
    } catch {
      // Cancelled by the user, or not allowed: nothing to do.
    }
  }

  // The share sheet exists only in some browsers; false during server render.
  const canShare = useSyncExternalStore(
    noopSubscribe,
    () => "share" in navigator,
    () => false,
  );
  const enc = encodeURIComponent;

  return (
    <Card className="grid grid-cols-1 gap-8 p-6 sm:p-8 md:grid-cols-[200px_1fr]">
      <div className="flex flex-col items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- data URL, nothing to optimize */}
        <img
          src={qrPng}
          alt={`QR code that opens the invite link for ${roomName}`}
          width={200}
          height={200}
          className="w-full max-w-[200px] rounded-2xl bg-white p-2 shadow-[0_0_0_1px_var(--line)]"
        />
        <a
          href={qrPng}
          download={`secret-santa-${code}.png`}
          className="text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          Download QR (PNG)
        </a>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label>Invite link</Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={joinUrl}
              aria-label="Invite link"
              onFocus={(e) => e.currentTarget.select()}
              className="h-11 min-w-0 flex-1 rounded-xl bg-white/[0.04] px-3.5 font-mono text-sm text-foreground outline-none"
            />
            <ActionButton primary onClick={() => copy("link", joinUrl)}>
              {copied === "link" ? "Copied" : "Copy link"}
            </ActionButton>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Room code</Label>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-3xl font-medium tracking-[0.16em] text-foreground">{code}</span>
            <ActionButton onClick={() => copy("code", code)}>
              {copied === "code" ? "Copied" : "Copy code"}
            </ActionButton>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            People can type this at{" "}
            <span className="font-mono">{joinCodeUrl.replace(/^https?:\/\//, "")}</span>.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Send it</Label>
          <div className="flex flex-wrap gap-2">
            {canShare && <ActionButton onClick={nativeShare}>Share…</ActionButton>}
            <ActionLink href={`https://wa.me/?text=${enc(message)}`}>WhatsApp</ActionLink>
            <ActionLink
              href={`mailto:?subject=${enc(`Join our Secret Santa: ${roomName}`)}&body=${enc(message)}`}
            >
              Email
            </ActionLink>
            <ActionLink href={`sms:?&body=${enc(message)}`}>Text message</ActionLink>
            <ActionButton onClick={() => copy("message", message)}>
              {copied === "message" ? "Copied" : "Copy invite text"}
            </ActionButton>
            <Link href={posterHref} className={buttonSmall}>
              Print poster
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}

const noopSubscribe = () => () => {};

function ActionButton({
  children,
  onClick,
  primary = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} className={primary ? `${buttonPrimary} shrink-0` : buttonSmall}>
      {children}
    </button>
  );
}

function ActionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={buttonSmall}>
      {children}
    </a>
  );
}
