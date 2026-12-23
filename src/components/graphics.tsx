/** Crisp architectural SVG icons and brand illustrations. Zero external assets. */

type IconProps = { className?: string };

export function LogoMark({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="lm-foil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dfa7" />
          <stop offset="0.48" stopColor="#f43f5e" />
          <stop offset="1" stopColor="#e11d48" />
        </linearGradient>
      </defs>
      <rect
        x="4.5"
        y="12.5"
        width="23"
        height="15"
        rx="3.5"
        fill="none"
        stroke="url(#lm-foil)"
        strokeWidth="1.65"
      />
      <rect
        x="3"
        y="8.5"
        width="26"
        height="4.5"
        rx="2"
        fill="none"
        stroke="url(#lm-foil)"
        strokeWidth="1.65"
      />
      <path d="M16 8.5v19" stroke="url(#lm-foil)" strokeWidth="1.65" />
      <path
        d="M16 8.5c-2.6-4.8-7.6-4.6-6.7-1.4.6 1.9 4.2 1.7 6.7 1.4Zm0 0c2.6-4.8 7.6-4.6 6.7-1.4-.6 1.9-4.2 1.7-6.7 1.4Z"
        fill="none"
        stroke="url(#lm-foil)"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowUpRightIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

export function LockIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ShieldCheckIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 3 4.5 6.2v5.6c0 4.6 3.2 8.7 7.5 9.8 4.3-1.1 7.5-5.2 7.5-9.8V6.2L12 3Z" />
      <path d="m8.8 12.1 2.2 2.2 4.4-4.6" />
    </svg>
  );
}

export function EyeOffIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M9.9 4.2A9.8 9.8 0 0 1 12 4c5.2 0 8.9 4.2 10 8a15.3 15.3 0 0 1-3.2 5" />
      <path d="M6.6 6.6A14.9 14.9 0 0 0 2 12c1.1 3.8 4.8 8 10 8 1.9 0 3.7-.6 5.2-1.6" />
      <path d="M14.1 14.1a3 3 0 0 1-4.2-4.2" />
      <path d="m3 3 18 18" />
    </svg>
  );
}

export function UsersIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="9" cy="8.2" r="3.4" />
      <path d="M2.8 19.5c.8-3.4 3.2-5.2 6.2-5.2s5.4 1.8 6.2 5.2" />
      <path d="M16.2 5.2a3.3 3.3 0 0 1 0 6.1M18 14.8c1.7.7 2.8 2.2 3.2 4.7" />
    </svg>
  );
}

export function ShuffleIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3 7h3.5c2 0 3.2.9 4.3 2.6l2.4 4.8c1.1 1.7 2.3 2.6 4.3 2.6H21" />
      <path d="M3 17h3.5c1.4 0 2.4-.4 3.2-1.2M14.3 8.2c.8-.8 1.8-1.2 3.2-1.2H21" />
      <path d="m18.5 4.5 2.5 2.5-2.5 2.5M18.5 14.5 21 17l-2.5 2.5" />
    </svg>
  );
}

export function SparkleIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 3c.5 4.5 2.5 6.5 7 7-4.5.5-6.5 2.5-7 7-.5-4.5-2.5-6.5-7-7 4.5-.5 6.5-2.5 7-7Z" />
      <path d="M19 16c.2 1.3.7 1.8 2 2-1.3.2-1.8.7-2 2-.2-1.3-.7-1.8-2-2 1.3-.2 1.8-.7 2-2Z" />
    </svg>
  );
}

export function MailIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m3.6 7.2 8.4 5.8 8.4-5.8" />
    </svg>
  );
}

export function GiftIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3.5" y="10" width="17" height="10.5" rx="2" />
      <rect x="2.5" y="7" width="19" height="3.2" rx="1" />
      <path d="M12 7v13.5" />
      <path d="M12 7c-1.8-3.2-5-3-4.4-.9.4 1.2 2.8 1 4.4.9Zm0 0c1.8-3.2 5-3 4.4-.9-.4 1.2-2.8 1-4.4.9Z" />
    </svg>
  );
}

export function CalendarIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3v4M16 3v4M3.5 9.8h17" />
    </svg>
  );
}

export function QrIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.2" />
      <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.2" />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.2" />
      <path d="M14 14h2.5v2.5H14zM18.5 14h2v2.5M14 18.5h2.5v2M18.5 18.5h2v2" />
    </svg>
  );
}

export function CheckIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function CopyIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2" />
      <path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function AlertIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4.5M12 16h.01" />
    </svg>
  );
}

export function KeyIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="8.5" cy="14.5" r="4.5" />
      <path d="m11.8 11.2 8-8M16.5 6.5l2.5 2.5M14 9l2 2" />
    </svg>
  );
}

/** Stylized vector QR block for the invite bento card. */
export function QrCodeArt({ className = "h-24 w-24" }: IconProps) {
  return (
    <svg viewBox="0 0 88 88" className={className} aria-hidden>
      <rect x="2" y="2" width="84" height="84" rx="12" fill="#f7f5f0" />
      {/* Finder patterns */}
      <g fill="#0b0c12">
        <rect x="11" y="11" width="20" height="20" rx="4" />
        <rect x="14.5" y="14.5" width="13" height="13" rx="2" fill="#f7f5f0" />
        <rect x="17.5" y="17.5" width="7" height="7" rx="1.2" />

        <rect x="57" y="11" width="20" height="20" rx="4" />
        <rect x="60.5" y="14.5" width="13" height="13" rx="2" fill="#f7f5f0" />
        <rect x="63.5" y="17.5" width="7" height="7" rx="1.2" />

        <rect x="11" y="57" width="20" height="20" rx="4" />
        <rect x="14.5" y="60.5" width="13" height="13" rx="2" fill="#f7f5f0" />
        <rect x="17.5" y="63.5" width="7" height="7" rx="1.2" />

        {/* Data dots */}
        <rect x="37" y="13" width="5" height="5" rx="1.2" />
        <rect x="46" y="13" width="5" height="5" rx="1.2" />
        <rect x="37" y="22" width="5" height="5" rx="1.2" />
        <rect x="46" y="26" width="5" height="5" rx="1.2" />

        <rect x="13" y="38" width="5" height="5" rx="1.2" />
        <rect x="22" y="42" width="5" height="5" rx="1.2" />
        <rect x="13" y="47" width="5" height="5" rx="1.2" />
        <rect x="28" y="36" width="5" height="5" rx="1.2" />

        <rect x="37" y="37" width="14" height="14" rx="4" fill="#e11d48" />
        <circle cx="44" cy="44" r="3" fill="#f7f5f0" />

        <rect x="57" y="37" width="5" height="5" rx="1.2" />
        <rect x="66" y="37" width="5" height="5" rx="1.2" />
        <rect x="72" y="44" width="5" height="5" rx="1.2" />
        <rect x="59" y="46" width="5" height="5" rx="1.2" />

        <rect x="37" y="57" width="5" height="5" rx="1.2" />
        <rect x="46" y="57" width="5" height="5" rx="1.2" />
        <rect x="37" y="66" width="5" height="5" rx="1.2" />
        <rect x="46" y="71" width="5" height="5" rx="1.2" />

        <rect x="57" y="58" width="5" height="5" rx="1.2" />
        <rect x="66" y="62" width="5" height="5" rx="1.2" />
        <rect x="72" y="57" width="5" height="5" rx="1.2" />
        <rect x="57" y="70" width="9" height="5" rx="1.2" />
        <rect x="70" y="70" width="7" height="5" rx="1.2" />
      </g>
    </svg>
  );
}

/** Refined wax-sealed envelope graphic for the check-email page. */
export function EnvelopeHero({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 220 160" className={className} aria-hidden>
      <defs>
        <linearGradient id="eh-card" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ebe6dc" />
        </linearGradient>
        <linearGradient id="eh-env" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#272936" />
          <stop offset="1" stopColor="#14151e" />
        </linearGradient>
        <linearGradient id="eh-seal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fb7185" />
          <stop offset="0.5" stopColor="#e11d48" />
          <stop offset="1" stopColor="#9f1239" />
        </linearGradient>
        <linearGradient id="eh-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dfa7" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      <ellipse cx="110" cy="148" rx="74" ry="7" fill="#000" opacity="0.55" />

      {/* Envelope back */}
      <rect x="24" y="48" width="172" height="94" rx="14" fill="url(#eh-env)" stroke="url(#eh-rim)" strokeWidth="1" />

      {/* Rising letter */}
      <g className="rise" style={{ ["--d" as string]: "220ms" }}>
        <rect x="44" y="16" width="132" height="84" rx="8" fill="url(#eh-card)" />
        <rect x="60" y="34" width="54" height="5" rx="2.5" fill="#e11d48" opacity="0.85" />
        <rect x="60" y="47" width="96" height="4.5" rx="2.25" fill="#cfc9be" />
        <rect x="60" y="58" width="80" height="4.5" rx="2.25" fill="#dbd6cc" />
        <rect x="60" y="69" width="60" height="4.5" rx="2.25" fill="#dbd6cc" />
      </g>

      {/* Envelope front pocket */}
      <path
        d="M24 62 L110 112 L196 62 V128 A14 14 0 0 1 182 142 H38 A14 14 0 0 1 24 128 Z"
        fill="url(#eh-env)"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="1"
      />
      <path d="M26 138 L92 98 M194 138 L128 98" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

      {/* Wax seal */}
      <circle cx="110" cy="108" r="18" fill="url(#eh-seal)" />
      <circle cx="110" cy="108" r="14" fill="none" stroke="rgba(246,223,167,0.5)" strokeWidth="1" />
      <path
        d="M103.5 108.5 L108 113 L117 103.5"
        stroke="#fff6e0"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Refined empty-state graphic: layered sealed cards. */
export function EmptyRoomsArt({ className = "w-56" }: IconProps) {
  return (
    <svg viewBox="0 0 240 132" className={className} aria-hidden>
      <defs>
        <linearGradient id="er-card-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="rgba(255,255,255,0.08)" />
          <stop offset="1" stopColor="rgba(255,255,255,0.02)" />
        </linearGradient>
        <linearGradient id="er-seal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fb7185" />
          <stop offset="1" stopColor="#9f1239" />
        </linearGradient>
      </defs>

      {/* Back left card */}
      <g transform="rotate(-8 80 78)">
        <rect
          x="32"
          y="34"
          width="88"
          height="62"
          rx="12"
          fill="url(#er-card-a)"
          stroke="rgba(255,255,255,0.08)"
        />
        <rect x="44" y="48" width="38" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
        <rect x="44" y="58" width="56" height="4" rx="2" fill="rgba(255,255,255,0.07)" />
      </g>

      {/* Back right card */}
      <g transform="rotate(8 160 78)">
        <rect
          x="120"
          y="34"
          width="88"
          height="62"
          rx="12"
          fill="url(#er-card-a)"
          stroke="rgba(255,255,255,0.08)"
        />
        <rect x="132" y="48" width="44" height="4" rx="2" fill="rgba(232,197,124,0.22)" />
        <rect x="132" y="58" width="54" height="4" rx="2" fill="rgba(255,255,255,0.07)" />
      </g>

      {/* Front centerpiece card */}
      <rect
        x="62"
        y="24"
        width="116"
        height="82"
        rx="14"
        fill="#11121b"
        stroke="rgba(255,255,255,0.14)"
      />
      <rect x="78" y="40" width="52" height="5" rx="2.5" fill="rgba(255,255,255,0.22)" />
      <rect x="78" y="52" width="84" height="4" rx="2" fill="rgba(255,255,255,0.08)" />
      <rect x="78" y="80" width="42" height="10" rx="5" fill="rgba(255,255,255,0.06)" />

      {/* Wax seal */}
      <circle cx="152" cy="79" r="14" fill="url(#er-seal)" />
      <circle cx="152" cy="79" r="10.5" fill="none" stroke="rgba(246,223,167,0.45)" strokeWidth="1" />
      <path
        d="M148 79h8M152 75v8"
        stroke="#fff6e0"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.9"
      />
    </svg>
  );
}
