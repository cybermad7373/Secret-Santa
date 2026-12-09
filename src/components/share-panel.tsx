"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Bezel } from "./ui";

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
    <Bezel coreClassName="grid grid-cols-1 gap-8 p-6 sm:p-8 md:grid-cols-[220px_1fr]">
      <div className="flex flex-col items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- data URL, nothing to optimize */}
        <img
          src={qrPng}
          alt={`QR code that opens the invite link for ${roomName}`}
          width={220}
          height={220}
          className="w-full max-w-[220px] rounded-3xl bg-white p-2 shadow-[0_20px_60px_-20px_rgba(255,59,92,0.6)]"
        />
        <a
          href={qrPng}
          download={`secret-santa-${code}.png`}
          className="text-sm text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Download QR (PNG)
        </a>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase tracking-[0.22em] text-muted">Invite link</span>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={joinUrl}
              aria-label="Invite link"
              onFocus={(e) => e.currentTarget.select()}
              className="h-12 min-w-0 flex-1 rounded-2xl bg-white/4 px-4 font-mono text-sm text-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]"
            />
            <ActionButton primary onClick={() => copy("link", joinUrl)}>
              {copied === "link" ? "Copied ✓" : "Copy link"}
            </ActionButton>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase tracking-[0.22em] text-muted">Room code</span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-3xl tracking-[0.2em] text-foreground">{code}</span>
            <ActionButton onClick={() => copy("code", code)}>
              {copied === "code" ? "Copied ✓" : "Copy code"}
            </ActionButton>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            People can type this at{" "}
            <span className="font-mono">{joinCodeUrl.replace(/^https?:\/\//, "")}</span>.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase tracking-[0.22em] text-muted">Send it</span>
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
              {copied === "message" ? "Copied ✓" : "Copy invite text"}
            </ActionButton>
            <Link
              href={posterHref}
              className="inline-flex h-10 items-center rounded-full bg-white/6 px-4 text-sm shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] transition-colors hover:bg-white/10"
            >
              Print poster
            </Link>
          </div>
        </div>
      </div>
    </Bezel>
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
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-10 shrink-0 items-center justify-center rounded-full px-4 text-sm font-medium transition-[transform,background-color] duration-500 ease-spring active:scale-[0.97] ${
        primary
          ? "h-12 bg-gradient-to-b from-[#ff4d6a] to-[#c8102e] px-6 text-white"
          : "bg-white/6 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}

function ActionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-10 items-center rounded-full bg-white/6 px-4 text-sm shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] transition-colors hover:bg-white/10"
    >
      {children}
    </a>
  );
}
