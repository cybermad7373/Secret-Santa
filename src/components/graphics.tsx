/** Hand-built SVG illustrations and hairline icons. No external assets. */

type IconProps = { className?: string };

export function LogoMark({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="lm-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff8fa3" />
          <stop offset="0.5" stopColor="#ff3b5c" />
          <stop offset="1" stopColor="#f5c76b" />
        </linearGradient>
      </defs>
      <rect x="4" y="12" width="24" height="16" rx="4" fill="none" stroke="url(#lm-g)" strokeWidth="1.6" />
      <rect x="2.5" y="8.5" width="27" height="5" rx="2" fill="none" stroke="url(#lm-g)" strokeWidth="1.6" />
      <path d="M16 8.5V28" stroke="url(#lm-g)" strokeWidth="1.6" />
      <path
        d="M16 8.5c-2.5-5-8-5-7-1.5 0.6 2 4.5 1.8 7 1.5Zm0 0c2.5-5 8-5 7-1.5-0.6 2-4.5 1.8-7 1.5Z"
        fill="none"
        stroke="url(#lm-g)"
        strokeWidth="1.6"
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
      strokeWidth="1.4"
      aria-hidden
    >
      <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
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
      strokeWidth="1.2"
      aria-hidden
    >
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" strokeLinecap="round" />
      <circle cx="12" cy="15.5" r="1.2" />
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
      strokeWidth="1.2"
      aria-hidden
    >
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5" strokeLinecap="round" />
      <path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.7 3 2.4 3.5 5.2" strokeLinecap="round" />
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
      strokeWidth="1.2"
      aria-hidden
    >
      <path
        d="M3 7h3.5c2 0 3.2.9 4.3 2.6l2.4 4.8c1.1 1.7 2.3 2.6 4.3 2.6H21M3 17h3.5c1.4 0 2.4-.4 3.2-1.2M14.3 8.2c.8-.8 1.8-1.2 3.2-1.2H21M18.5 4.5 21 7l-2.5 2.5M18.5 14.5 21 17l-2.5 2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SparkleIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden
    >
      <path
        d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z"
        strokeLinejoin="round"
      />
      <path d="M19 15.5c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5Z" />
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
      strokeWidth="1.2"
      aria-hidden
    >
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" strokeLinejoin="round" />
    </svg>
  );
}

function Twinkles({ points }: { points: [number, number, number, number][] }) {
  return (
    <>
      {points.map(([x, y, s, d], i) => (
        <path
          key={i}
          className="twinkle"
          style={{ ["--d" as string]: `${d}ms` }}
          d={`M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`}
          fill="#fff6e0"
        />
      ))}
    </>
  );
}

/** Hero illustration: a gift box whose lid lifts and glows when its parent `.group` is hovered. */
export function GiftHero({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden>
      <defs>
        <linearGradient id="gh-box" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff4d6a" />
          <stop offset="1" stopColor="#8f0b22" />
        </linearGradient>
        <linearGradient id="gh-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a20e29" />
          <stop offset="1" stopColor="#5e0716" />
        </linearGradient>
        <linearGradient id="gh-lid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7088" />
          <stop offset="1" stopColor="#c8102e" />
        </linearGradient>
        <linearGradient id="gh-ribbon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe4a8" />
          <stop offset="0.5" stopColor="#f5c76b" />
          <stop offset="1" stopColor="#b4862f" />
        </linearGradient>
        <radialGradient id="gh-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe9b8" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#f5c76b" stopOpacity="0.4" />
          <stop offset="1" stopColor="#f5c76b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gh-floor" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="200" cy="338" rx="130" ry="18" fill="url(#gh-floor)" />

      {/* light escaping from inside the box */}
      <ellipse
        cx="200"
        cy="170"
        rx="150"
        ry="120"
        fill="url(#gh-glow)"
        className="origin-center scale-75 opacity-40 transition-all duration-1000 ease-[var(--ease-spring)] [transform-box:fill-box] group-hover:scale-110 group-hover:opacity-100"
      />

      {/* box body */}
      <path d="M90 180h220v130a20 20 0 0 1-20 20H110a20 20 0 0 1-20-20Z" fill="url(#gh-box)" />
      <path d="M270 180h40v130a20 20 0 0 1-20 20h-20Z" fill="url(#gh-side)" opacity="0.7" />
      <rect x="185" y="180" width="30" height="150" fill="url(#gh-ribbon)" />
      <path d="M90 196h220" stroke="#000" strokeOpacity="0.25" strokeWidth="6" />

      {/* lid + bow: lifts on hover */}
      <g className="transition-transform duration-1000 ease-[var(--ease-spring)] group-hover:-translate-y-8 group-hover:-rotate-6 [transform-box:fill-box] origin-bottom-left">
        <rect x="76" y="148" width="248" height="42" rx="12" fill="url(#gh-lid)" />
        <rect x="76" y="148" width="248" height="10" rx="5" fill="#fff" opacity="0.18" />
        <rect x="183" y="148" width="34" height="42" fill="url(#gh-ribbon)" />
        <path
          d="M200 148c-18-40-70-52-74-24-3 20 40 26 74 24Z"
          fill="none"
          stroke="url(#gh-ribbon)"
          strokeWidth="14"
          strokeLinejoin="round"
        />
        <path
          d="M200 148c18-40 70-52 74-24 3 20-40 26-74 24Z"
          fill="none"
          stroke="url(#gh-ribbon)"
          strokeWidth="14"
          strokeLinejoin="round"
        />
        <circle cx="200" cy="146" r="13" fill="url(#gh-ribbon)" />
      </g>

      {/* gift tag with a question mark: the secret */}
      <g className="origin-top transition-transform duration-1000 ease-[var(--ease-spring)] [transform-box:fill-box] group-hover:rotate-12">
        <path d="M262 214l36 0 10 12v38l-46 0Z" fill="#f4f1ea" />
        <circle cx="300" cy="226" r="3" fill="#8f0b22" />
        <text
          x="279"
          y="256"
          textAnchor="middle"
          fontSize="30"
          fontFamily="serif"
          fontStyle="italic"
          fill="#8f0b22"
        >
          ?
        </text>
      </g>

      <Twinkles
        points={[
          [70, 110, 9, 0],
          [330, 90, 12, 600],
          [350, 230, 7, 1200],
          [50, 250, 6, 400],
          [140, 60, 6, 900],
          [270, 40, 8, 1500],
        ]}
      />
    </svg>
  );
}

/** Envelope with a sealed letter that rises on load. */
export function EnvelopeHero({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden>
      <defs>
        <linearGradient id="ev-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff4d6a" />
          <stop offset="1" stopColor="#8f0b22" />
        </linearGradient>
        <linearGradient id="ev-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe4a8" />
          <stop offset="1" stopColor="#b4862f" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="186" rx="80" ry="8" fill="#000" opacity="0.4" />
      <rect x="30" y="70" width="180" height="110" rx="14" fill="url(#ev-body)" />
      <g className="rise" style={{ ["--d" as string]: "500ms" }}>
        <rect x="52" y="30" width="136" height="100" rx="8" fill="#f4f1ea" />
        <rect x="68" y="50" width="70" height="6" rx="3" fill="#c9c3b5" />
        <rect x="68" y="64" width="104" height="6" rx="3" fill="#ddd8cc" />
        <rect x="68" y="78" width="90" height="6" rx="3" fill="#ddd8cc" />
      </g>
      <path d="M30 84l90 58 90-58v82a14 14 0 0 1-14 14H44a14 14 0 0 1-14-14Z" fill="url(#ev-body)" />
      <path d="M30 180l70-52M210 180l-70-52" stroke="#000" strokeOpacity="0.2" strokeWidth="2" />
      <circle cx="120" cy="136" r="16" fill="url(#ev-gold)" />
      <path d="M114 136l4 4 8-8" stroke="#8f0b22" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <Twinkles
        points={[
          [24, 40, 7, 0],
          [214, 30, 9, 700],
          [224, 110, 5, 1300],
        ]}
      />
    </svg>
  );
}

/** Empty-state illustration: three small wrapped gifts in a row. */
export function GiftStack({ className = "" }: IconProps) {
  const gifts = [
    { x: 20, w: 70, h: 56, c: "#c8102e", d: 0 },
    { x: 100, w: 84, h: 76, c: "#0f8a68", d: 150 },
    { x: 194, w: 62, h: 48, c: "#b4862f", d: 300 },
  ];
  return (
    <svg viewBox="0 0 276 120" className={className} aria-hidden>
      {gifts.map((g, i) => {
        const y = 110 - g.h;
        return (
          <g key={i} className="rise" style={{ ["--d" as string]: `${g.d}ms` }}>
            <rect x={g.x} y={y} width={g.w} height={g.h} rx="8" fill={g.c} />
            <rect x={g.x + g.w / 2 - 5} y={y} width="10" height={g.h} fill="#f5c76b" />
            <rect x={g.x} y={y + g.h / 2 - 4} width={g.w} height="8" fill="#f5c76b" opacity="0.85" />
            <path
              d={`M${g.x + g.w / 2} ${y}c-6-12-20-14-20-6 0 6 12 7 20 6Zm0 0c6-12 20-14 20-6 0 6-12 7-20 6Z`}
              fill="none"
              stroke="#f5c76b"
              strokeWidth="4"
            />
          </g>
        );
      })}
      <path d="M0 111h276" stroke="#fff" strokeOpacity="0.12" />
    </svg>
  );
}
