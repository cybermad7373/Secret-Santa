/** Brand mark and line icons. One stroke weight (1.5) across the set. */

type IconProps = { className?: string };

export function LogoMark({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" fill="var(--accent)" />
      <g fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="8" y="14" width="16" height="10" rx="1.5" />
        <path d="M7 11.5h18v2.5H7zM16 11.5V24" />
        <path d="M16 11.5c-1.6-3.2-5.2-3.6-5-1.4.2 1.5 3 1.6 5 1.4Zm0 0c1.6-3.2 5.2-3.6 5-1.4-.2 1.5-3 1.6-5 1.4Z" />
      </g>
    </svg>
  );
}

function Line({ className = "h-5 w-5", children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export function LockIcon(p: IconProps) {
  return (
    <Line {...p}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
    </Line>
  );
}

export function MailIcon(p: IconProps) {
  return (
    <Line {...p}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </Line>
  );
}

export function GiftIcon(p: IconProps) {
  return (
    <Line {...p}>
      <rect x="4" y="10" width="16" height="10.5" rx="1.5" />
      <path d="M3 7.5h18V10H3zM12 7.5v13" />
      <path d="M12 7.5c-1.8-3.6-6-4-5.8-1.5.2 1.7 3.5 1.8 5.8 1.5Zm0 0c1.8-3.6 6-4 5.8-1.5-.2 1.7-3.5 1.8-5.8 1.5Z" />
    </Line>
  );
}

export function QrIcon(p: IconProps) {
  return (
    <Line {...p}>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <path d="M14 14h2.5v2.5M20 14v.01M14 20h.01M17 20h3v-3" />
    </Line>
  );
}

export function ListIcon(p: IconProps) {
  return (
    <Line {...p}>
      <path d="M9 6.5h11M9 12h11M9 17.5h11" />
      <path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" strokeWidth="2.2" />
    </Line>
  );
}

export function SplitIcon(p: IconProps) {
  return (
    <Line {...p}>
      <circle cx="7" cy="12" r="3" />
      <circle cx="17" cy="12" r="3" />
      <path d="M4 4l16 16" />
    </Line>
  );
}

export function CalendarIcon(p: IconProps) {
  return (
    <Line {...p}>
      <rect x="4" y="5.5" width="16" height="15" rx="2.5" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </Line>
  );
}

export function QuestionIcon(p: IconProps) {
  return (
    <Line {...p}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.8 9.5a2.3 2.3 0 0 1 4.4.9c0 1.6-2.2 1.9-2.2 3.3M12 17h.01" />
    </Line>
  );
}

export function ChevronRight(p: IconProps) {
  return (
    <Line {...p}>
      <path d="m9.5 6 6 6-6 6" />
    </Line>
  );
}

export function CheckIcon(p: IconProps) {
  return (
    <Line {...p}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Line>
  );
}
