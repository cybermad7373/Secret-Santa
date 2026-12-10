"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

/*
 * The landing page: one pinned night scene. The headline sits in the sky;
 * scrolling fades it, the moon rises behind the mountains, Santa's sleigh
 * crosses in front of it shedding gold dust, the town lights up below as he
 * passes, and a closing call to action fades in.
 *
 * Everything that moves is driven by scroll position: the reindeer only
 * gallop while you scroll. Per-frame work writes straight to the DOM through
 * refs, never React state. Only the sparkle dust keeps animating briefly
 * after scrolling stops, so it can settle and fade.
 */

/* ---------- Palette ---------- */

const C = {
  far: "#26346a",
  farSnow: "#4a5c9a",
  hill: "#1b2652",
  wall: "#151e44",
  wallAlt: "#18224b",
  roof: "#0f1736",
  pine: "#0f1a38",
  pineFore: "#090f26",
  snow: "#e3e9f5",
  snowShade: "#aab6d0",
  gold: "#e9c46a",
  red: "#d23c4c",
  redDeep: "#8a1b2b",
  fur: "#f4f1ea",
  skin: "#f0c4a2",
  deer: "#8b5a37",
  deerDark: "#62391f",
  deerLight: "#d3b48a",
  antler: "#e2cfa4",
};

/* ---------- Static backdrop, drawn in a 1600×900 box, cropped to fill ---------- */

const VB_W = 1600;
const VB_H = 900;
const GROUND = 840;

/** How far each layer drifts left over the whole scroll, in backdrop units. */
const DRIFT = 130;
const DEPTH = { far: 0.08, mid: 0.2, town: 0.42, fore: 1 } as const;

type House = {
  x: number;
  w: number;
  h: number;
  roof: number;
  chimney?: number;
  lights?: boolean;
  door?: boolean;
};

const HOUSES: House[] = [
  { x: -60, w: 90, h: 70, roof: 36, chimney: 0.7 },
  { x: 60, w: 72, h: 92, roof: 34, lights: true },
  { x: 170, w: 112, h: 60, roof: 42, chimney: 0.25, door: true },
  { x: 318, w: 80, h: 100, roof: 36, chimney: 0.7, lights: true },
  { x: 430, w: 98, h: 68, roof: 40, door: true },
  { x: 565, w: 76, h: 90, roof: 32, chimney: 0.3, lights: true },
  { x: 680, w: 108, h: 62, roof: 44, chimney: 0.72, door: true },
  { x: 825, w: 82, h: 96, roof: 34, lights: true },
  { x: 945, w: 98, h: 72, roof: 40, chimney: 0.28, door: true },
  { x: 1080, w: 74, h: 86, roof: 32, chimney: 0.7, lights: true },
  { x: 1190, w: 112, h: 64, roof: 42, door: true },
  { x: 1340, w: 80, h: 94, roof: 34, chimney: 0.3, lights: true },
  { x: 1455, w: 100, h: 70, roof: 40, chimney: 0.7, door: true },
  { x: 1590, w: 84, h: 88, roof: 34, lights: true },
  { x: 1710, w: 96, h: 66, roof: 40, chimney: 0.3 },
];

const TOWN_PINES = [
  { x: 45, h: 120 },
  { x: 300, h: 96 },
  { x: 548, h: 132 },
  { x: 806, h: 104 },
  { x: 1062, h: 126 },
  { x: 1322, h: 98 },
  { x: 1574, h: 118 },
];

const BULB_COLORS = ["#f3d48e", "#ee5a72", "#6fd3a8", "#86b6ff"];

/** Seeded random numbers so server and client render the same markup. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const STARS = (() => {
  const rand = seeded(7);
  return Array.from({ length: 110 }, () => ({
    x: Math.round(rand() * VB_W),
    y: Math.round(rand() * 600),
    r: +(rand() * 1.1 + 0.4).toFixed(2),
    o: +(rand() * 0.55 + 0.2).toFixed(2),
  }));
})();

const VILLAGE = (() => {
  const rand = seeded(19);
  return Array.from({ length: 22 }, (_, i) => ({
    x: Math.round(-60 + i * 82 + rand() * 30),
    s: +(1.05 + rand() * 0.5).toFixed(2),
    lit: rand() > 0.35,
  }));
})();

/** Window panes, with the backdrop x of each (used to light them). */
const WINDOWS = HOUSES.flatMap((h, i) => {
  const top = GROUND - h.h;
  const count = h.w > 95 ? 2 : 1;
  return Array.from({ length: count }, (_, k) => {
    const cx = h.x + (h.w * (k + 1)) / (count + 1);
    return { key: `${i}-${k}`, x: cx - 7, y: top + h.h * 0.28, cx };
  });
});

function Pine({
  x,
  base,
  h,
  fill,
  snow,
}: {
  x: number;
  base: number;
  h: number;
  fill: string;
  snow: string;
}) {
  const tiers = [0, 1, 2, 3].map((i) => {
    const top = base - h + i * h * 0.2;
    const bottom = top + h * 0.38;
    const half = h * (0.15 + i * 0.055);
    const capH = h * 0.09;
    const capHalf = (half * capH) / (h * 0.38);
    return { top, bottom, half, capH, capHalf };
  });
  return (
    <g>
      <rect x={x - h * 0.03} y={base - h * 0.06} width={h * 0.06} height={h * 0.08} fill={fill} />
      {tiers.map((t, i) => (
        <g key={i}>
          <path d={`M${x} ${t.top} L${x + t.half} ${t.bottom} L${x - t.half} ${t.bottom} Z`} fill={fill} />
          <path
            d={`M${x} ${t.top} L${x + t.capHalf} ${t.top + t.capH} Q${x + t.capHalf * 0.4} ${t.top + t.capH * 0.75} ${x} ${t.top + t.capH * 1.05} Q${x - t.capHalf * 0.4} ${t.top + t.capH * 0.75} ${x - t.capHalf} ${t.top + t.capH} Z`}
            fill={snow}
          />
        </g>
      ))}
    </g>
  );
}

function HouseShape({ h, alt, smokeId }: { h: House; alt: boolean; smokeId: number }) {
  const top = GROUND - h.h;
  const peak = top - h.roof;
  const cx = h.x + h.w / 2;
  const eaveL = h.x - 10;
  const eaveR = h.x + h.w + 10;
  const chimneyX = h.chimney !== undefined ? h.x + h.w * h.chimney : 0;
  const chimneyTop = peak - 4;
  const bulbs: { x: number; y: number; c: string }[] = [];
  if (h.lights) {
    const n = Math.max(4, Math.round(h.w / 12));
    for (let i = 0; i <= n; i++) {
      const bx = h.x + 2 + ((h.w - 4) * i) / n;
      const sag = Math.sin((i / n) * Math.PI) * 4;
      bulbs.push({ x: bx, y: top + 6 + sag, c: BULB_COLORS[(i + smokeId) % BULB_COLORS.length] });
    }
  }
  return (
    <g>
      {h.chimney !== undefined && (
        <>
          {[0, 1, 2].map((k) => (
            <circle
              key={k}
              className="scene-smoke"
              cx={chimneyX + 7}
              cy={chimneyTop - 6}
              r="10"
              fill="url(#scene-smoke)"
              style={{ animationDelay: `${-(k * 2.4 + smokeId * 0.9)}s` }}
            />
          ))}
          <rect x={chimneyX} y={chimneyTop} width="14" height={h.roof + 4} fill={C.roof} />
          <rect x={chimneyX - 2} y={chimneyTop - 4} width="18" height="6" rx="3" fill={C.snow} />
        </>
      )}
      <rect x={h.x} y={top} width={h.w} height={h.h} fill={alt ? C.wallAlt : C.wall} />
      <path d={`M${eaveL} ${top} L${cx} ${peak} L${eaveR} ${top} Z`} fill={C.roof} />
      {/* snow on the roof: a thick soft band with a brighter crest */}
      <path
        d={`M${eaveL - 2} ${top + 1} L${cx} ${peak - 1} L${eaveR + 2} ${top + 1}`}
        fill="none"
        stroke={C.snow}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M${eaveL + 4} ${top - 3} L${cx} ${peak - 4} L${eaveR - 4} ${top - 3}`}
        fill="none"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />
      {h.door && (
        <g>
          <path d={`M${cx - 8} ${GROUND} V${GROUND - 20} a8 8 0 0 1 16 0 V${GROUND}Z`} fill="#24182a" />
          <circle cx={cx} cy={GROUND - 20} r="5" fill="none" stroke="#2f6b4f" strokeWidth="2.6" />
          <circle cx={cx} cy={GROUND - 15.5} r="1.4" fill="#d94a5a" />
        </g>
      )}
      {bulbs.length > 0 && (
        <g>
          <path
            d={bulbs.map((b, i) => `${i ? "L" : "M"}${b.x.toFixed(1)} ${(b.y - 2).toFixed(1)}`).join(" ")}
            fill="none"
            stroke="#0a0f24"
            strokeWidth="1"
          />
          {bulbs.map((b, i) => (
            <circle
              key={i}
              className="scene-bulb"
              cx={b.x}
              cy={b.y}
              r="2.1"
              fill={b.c}
              style={{ animationDelay: `${-((i * 0.37 + smokeId * 0.5) % 3.2)}s` }}
            />
          ))}
        </g>
      )}
    </g>
  );
}

function Backdrop({ uid }: { uid: string }) {
  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <defs>
        <radialGradient id="scene-smoke">
          <stop offset="0" stopColor="#d6deef" stopOpacity="0.9" />
          <stop offset="1" stopColor="#d6deef" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-win`}>
          <stop offset="0" stopColor="#f8cf7c" stopOpacity="0.45" />
          <stop offset="1" stopColor="#f8cf7c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-horizon`} cx="0.5" cy="1" r="0.6">
          <stop offset="0" stopColor="#f2a86a" stopOpacity="0.16" />
          <stop offset="1" stopColor="#f2a86a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.snow} />
          <stop offset="1" stopColor={C.snowShade} />
        </linearGradient>
        <linearGradient id={`${uid}-far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.far} />
          <stop offset="1" stopColor="#1d295a" />
        </linearGradient>
      </defs>

      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />
      ))}

      <g data-depth={DEPTH.far}>
        <path
          d="M-100 700 L60 612 L150 652 L300 562 L430 642 L520 602 L640 668 L780 590 L900 646 L1010 600 L1130 660 L1260 576 L1390 640 L1480 612 L1600 660 L1750 618 L1750 900 L-100 900Z"
          fill={`url(#${uid}-far)`}
        />
        {[
          [60, 612],
          [300, 562],
          [520, 602],
          [780, 590],
          [1010, 600],
          [1260, 576],
          [1480, 612],
        ].map(([px, py]) => (
          <path
            key={px}
            d={`M${px} ${py} L${px + 30} ${py + 22} L${px + 16} ${py + 17} L${px + 6} ${py + 26} L${px - 6} ${py + 18} L${px - 18} ${py + 24} L${px - 32} ${py + 23} Z`}
            fill={C.farSnow}
          />
        ))}
      </g>

      <rect x="-100" y="600" width="1800" height="300" fill={`url(#${uid}-horizon)`} />

      <g data-depth={DEPTH.mid}>
        {VILLAGE.map((v, i) => (
          <g key={i} transform={`translate(${v.x} 716) scale(${v.s})`}>
            <rect x="-9" y="-14" width="18" height="14" fill="#18224a" />
            <path d="M-12 -14 L0 -24 L12 -14 Z" fill="#141c40" />
            <path d="M-12 -14 L0 -24 L12 -14" fill="none" stroke="#9fb0d6" strokeWidth="2" />
            {v.lit && <rect x="-2" y="-10" width="4" height="4" fill="#f3c56b" opacity="0.85" />}
          </g>
        ))}
        <path
          d="M-150 708 C 300 694 600 714 900 706 C 1200 698 1450 712 1800 702 L1800 900 L-150 900Z"
          fill={C.hill}
        />
        <path
          d="M-150 708 C 300 694 600 714 900 706 C 1200 698 1450 712 1800 702"
          fill="none"
          stroke="#8fa2cf"
          strokeWidth="2"
          opacity="0.35"
        />
      </g>

      <g data-depth={DEPTH.town}>
        {TOWN_PINES.map((p) => (
          <Pine key={p.x} x={p.x} base={GROUND} h={p.h} fill={C.pine} snow="#c8d3ea" />
        ))}
        {HOUSES.map((h, i) => (
          <HouseShape key={i} h={h} alt={i % 2 === 1} smokeId={i} />
        ))}
        {WINDOWS.map((w) => (
          <g key={w.key} className="scene-window" data-cx={w.cx}>
            <circle className="glow" cx={w.cx} cy={w.y + 8} r="30" fill={`url(#${uid}-win)`} />
            <rect className="pane" x={w.x} y={w.y} width="14" height="16" rx="1.5" />
            <path
              d={`M${w.cx} ${w.y} V${w.y + 16} M${w.x} ${w.y + 8} H${w.x + 14}`}
              stroke="#151e44"
              strokeWidth="1.6"
            />
          </g>
        ))}
        <path
          d={`M-150 ${GROUND + 6} C 200 ${GROUND - 8} 600 ${GROUND + 2} 900 ${GROUND - 2} C 1200 ${GROUND - 6} 1500 ${GROUND + 6} 1800 ${GROUND - 4} L1800 900 L-150 900Z`}
          fill={`url(#${uid}-ground)`}
        />
      </g>

      <g data-depth={DEPTH.fore}>
        <path
          d="M-200 900 L-200 874 C 100 858 300 882 520 880 C 800 876 1000 892 1200 886 C 1450 878 1600 862 1900 872 L1900 900Z"
          fill="#f1f4fb"
        />
        <Pine x={-20} base={905} h={330} fill={C.pineFore} snow="#7f90bb" />
        <Pine x={70} base={910} h={190} fill={C.pineFore} snow="#7f90bb" />
        <Pine x={1700} base={905} h={300} fill={C.pineFore} snow="#7f90bb" />
        <Pine x={1800} base={910} h={200} fill={C.pineFore} snow="#7f90bb" />
      </g>
    </svg>
  );
}

/* ---------- Santa, sleigh and team, drawn facing right ---------- */

type LegProps = { hx: number; hy: number; kind: "front" | "back"; near: boolean };

function Leg({ hx, hy, kind, near }: LegProps) {
  const base = kind === "front" ? -58 : 52;
  return (
    <g
      data-leg={kind}
      data-hx={hx}
      data-hy={hy}
      data-near={near ? 1 : 0}
      transform={`translate(${hx} ${hy}) rotate(${base})`}
    >
      <path
        d={kind === "front" ? "M0 0 L1 11 L-3 20" : "M0 0 L-2 10 L1 20"}
        fill="none"
        stroke={near ? C.deer : C.deerDark}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={kind === "front" ? "M-2.4 18.5 L-3.4 22" : "M0.8 18.5 L1.2 22"}
        stroke="#241510"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
    </g>
  );
}

const DEER_SPACING = 84;
const DEER_X0 = 184;
const TEAM = [0, 1, 2, 3].map((i) => ({ x: DEER_X0 + i * DEER_SPACING, y: -4 - i * 4 }));
const HAND = { x: 90, y: -8 };

function Reindeer({
  index,
  x,
  y,
  lead,
  noseGlow,
}: {
  index: number;
  x: number;
  y: number;
  lead: boolean;
  noseGlow: string;
}) {
  return (
    <g data-deer={index} data-x={x} data-y={y} transform={`translate(${x} ${y})`}>
      {lead && <circle cx="51" cy="-28.5" r="18" fill={`url(#${noseGlow})`} />}
      <Leg hx={-15} hy={3} kind="back" near={false} />
      <Leg hx={15} hy={3} kind="front" near={false} />
      <path d="M-27 -6 C -33 -10 -34 -3 -28 -1 Z" fill="#efe4cf" />
      <path
        d="M-27 -3 C -27 -13 -15 -16 0 -15 C 14 -15 25 -13 28 -5 C 31 3 22 8 10 8 L -14 8 C -23 8 -27 4 -27 -3 Z"
        fill={C.deer}
      />
      <path d="M-20 5 C -8 9 10 9 22 3 C 14 10 -4 11 -20 5 Z" fill={C.deerLight} opacity="0.7" />
      <path d="M17 -11 C 22 -18 26 -26 28 -33 L 37 -31 C 35 -21 31 -10 26 -3 Z" fill={C.deer} />
      <ellipse cx="25" cy="-4" rx="4.5" ry="6" fill={C.deerLight} />
      <path
        d="M27 -36 C 30 -41 38 -41 43 -37 L 51 -31 C 53 -29 52 -26 49 -26 L 40 -27 C 33 -27 27 -30 27 -36 Z"
        fill="#94613d"
      />
      <path d="M30 -38 L 23 -44 L 32 -41 Z" fill={C.deerDark} />
      <g fill="none" stroke={C.antler} strokeWidth="2.2" strokeLinecap="round">
        <path d="M33 -40 C 31 -50 26 -55 19 -57 M29.5 -49 C 26 -50 23 -48 22 -46" />
        <path d="M37 -40 C 39 -51 44 -56 50 -60 M42 -51 C 45 -51 48 -49 49 -47" />
      </g>
      <circle cx="38.5" cy="-34" r="1.5" fill="#140c08" />
      <circle cx="51" cy="-28.5" r={lead ? 3 : 2.4} fill={lead ? "#ff4d5a" : "#2a1810"} />
      {/* harness */}
      <path d="M-5 -15 C -7 -4 -7 2 -5 8" fill="none" stroke="#9a1f2e" strokeWidth="4" />
      <path
        d="M20 -13 C 24 -8 29 -7 33 -9"
        fill="none"
        stroke="#9a1f2e"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="26" cy="-6.5" r="2.6" fill={C.gold} />
      <Leg hx={-19} hy={4} kind="back" near />
      <Leg hx={19} hy={4} kind="front" near />
    </g>
  );
}

function Team({ uid }: { uid: string }) {
  const reins = TEAM.map((d) => `${d.x + 30} ${d.y - 10}`);
  let reinPath = `M${HAND.x} ${HAND.y}`;
  let prev = HAND;
  for (const [i, p] of reins.entries()) {
    const [px, py] = p.split(" ").map(Number);
    const midX = (prev.x + px) / 2;
    const midY = Math.max(prev.y, py) + (i === 0 ? 14 : 8);
    reinPath += ` Q${midX} ${midY} ${px} ${py}`;
    prev = { x: px, y: py };
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-red`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e04a5a" />
          <stop offset="1" stopColor={C.redDeep} />
        </linearGradient>
        <radialGradient id={`${uid}-nose`}>
          <stop offset="0" stopColor="#ff5a64" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ff5a64" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* gifts and sack behind the seat */}
      <rect x="2" y="-60" width="15" height="15" rx="1.5" fill="#3d8a6a" />
      <path d="M9.5 -60 V-45 M2 -52.5 H17" stroke={C.gold} strokeWidth="2.4" />
      <rect x="17" y="-55" width="12" height="12" rx="1.5" fill={C.gold} transform="rotate(10 23 -49)" />
      <path d="M23 -55 V-43 M17 -49 H29" stroke={C.red} strokeWidth="2.2" transform="rotate(10 23 -49)" />
      <path d="M-4 -6 C -12 -18 -8 -42 10 -46 C 30 -49 38 -26 32 -6 Z" fill="#8b6a48" />
      <path d="M2 -40 C 10 -36 20 -37 28 -42" fill="none" stroke="#6a4e33" strokeWidth="2" />

      {/* Santa */}
      <path d="M38 14 C 36 -8 42 -27 57 -29 C 70 -29 77 -15 77 4 L 77 14 Z" fill={C.red} />
      <path d="M57 -28 L 57 14" stroke={C.fur} strokeWidth="4" />
      <rect x="38.5" y="-5" width="38.5" height="5.5" fill="#1c1720" />
      <rect x="64" y="-6" width="7" height="7.5" fill="none" stroke={C.gold} strokeWidth="1.6" />
      <circle cx="60" cy="-38" r="8.5" fill={C.skin} />
      <path d="M50 -38 C 49 -25 55 -18 62 -18 C 69 -18 73 -26 70 -36 C 66 -31 55 -31 50 -38 Z" fill={C.fur} />
      <path
        d="M59 -32 C 62 -35.5 67 -35.5 70 -32"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="67.5" cy="-36" r="2" fill="#e8957f" />
      <circle cx="63" cy="-40.5" r="1.3" fill="#1a1416" />
      <g data-hat>
        <path d="M52 -44 C 52 -56 62 -59 69 -46 Z" fill={C.red} />
        <path
          d="M56 -53 C 48 -61 40 -60 34 -54"
          fill="none"
          stroke={C.red}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="33" cy="-53" r="4.6" fill="#fff" />
      </g>
      <path d="M50 -45 C 56 -49 66 -49 71 -45 L 71 -40.5 C 65 -44 56 -44 50 -40.5 Z" fill={C.fur} />
      <path
        d="M64 -17 C 72 -12 80 -9 86 -8"
        fill="none"
        stroke={C.red}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <circle cx="85" cy="-8" r="4.8" fill={C.fur} />

      {/* reins run under the team */}
      <path d={reinPath} fill="none" stroke="#6b2a2a" strokeWidth="1.4" />
      <circle cx={HAND.x} cy={HAND.y} r="4.2" fill="#2c5a45" />

      {/* sleigh body, in front of Santa's legs */}
      <path
        d="M4 -30 C -8 -30 -10 -12 -2 2 L 8 24 C 12 30 18 32 26 32 L 104 32 C 120 32 128 22 130 6 C 131 -1 125 -3 121 1 C 117 10 111 13 103 13 L 44 13 C 38 13 34 9 34 2 L 34 -12 C 34 -24 22 -31 4 -30 Z"
        fill={`url(#${uid}-red)`}
      />
      <g fill="none" stroke={C.gold} strokeWidth="2.4" strokeLinecap="round">
        <path d="M4 -30 C -8 -30 -10 -12 -2 2" />
        <path d="M121 1 C 117 10 111 13 103 13 L 44 13" />
        <path d="M58 25 c 8 -9 20 -9 24 0 c 3 6 -5 10 -9 5" strokeWidth="1.8" />
        <path d="M8 -20 c 6 -4 13 0 9 7" strokeWidth="1.8" />
        <path d="M26 32 L 104 32" strokeWidth="1.6" opacity="0.7" />
      </g>
      <g fill="none" stroke={C.gold} strokeLinecap="round">
        <path d="M24 32 V 42 M 100 32 V 42" strokeWidth="3" />
        <path d="M-8 42 L 120 42 C 140 42 146 30 140 20 C 136 14 128 16 128 22" strokeWidth="3.2" />
      </g>

      {TEAM.map((d, i) => (
        <Reindeer key={i} index={i} x={d.x} y={d.y} lead={i === TEAM.length - 1} noseGlow={`${uid}-nose`} />
      ))}
    </g>
  );
}

const TEAM_W = 500; // drawn width in local units
const TEAM_CX = 230; // local x that rides on the path
const EMIT = { x: -6, y: 42 }; // back of the runner, where the dust comes from

/** Flight path in 0–1 space of the frame: low on the left, past the moon, out top right. */
function flightPath(w: number, h: number) {
  const P = (x: number, y: number) => `${(x * w).toFixed(1)} ${(y * h).toFixed(1)}`;
  return `M${P(-0.3, 0.72)} C${P(0.1, 0.66)} ${P(0.42, 0.3)} ${P(0.68, 0.36)} S${P(1.02, 0.46)} ${P(1.4, 0.12)}`;
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/* ---------- Sparkle dust ---------- */

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  r: number;
  star: boolean;
};

function drawSparks(ctx: CanvasRenderingContext2D, sparks: Spark[]) {
  ctx.globalCompositeOperation = "lighter";
  for (const s of sparks) {
    const a = Math.pow(1 - s.age / s.life, 1.6);
    ctx.fillStyle = `rgba(243, 212, 142, ${(a * 0.18).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 240, 205, ${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    if (s.star) {
      const l = s.r * 4.5 * a;
      ctx.strokeStyle = `rgba(255, 236, 190, ${(a * 0.8).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(s.x - l, s.y);
      ctx.lineTo(s.x + l, s.y);
      ctx.moveTo(s.x, s.y - l);
      ctx.lineTo(s.x, s.y + l);
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = "source-over";
}

/* ---------- Scene ---------- */

export function SantaScroll({ intro, outro }: { intro: ReactNode; outro: ReactNode }) {
  // useId output can contain characters that break url(#id) references.
  const uid = `ss${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const overlay = useRef<SVGSVGElement>(null);
  const route = useRef<SVGPathElement>(null);
  const sleigh = useRef<SVGGElement>(null);
  const moonSvg = useRef<SVGSVGElement>(null);
  const moon = useRef<SVGGElement>(null);
  const dust = useRef<HTMLCanvasElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const sec = section.current;
    const fr = frame.current;
    const svg = overlay.current;
    const path = route.current;
    const sl = sleigh.current;
    const msvg = moonSvg.current;
    const canvas = dust.current;
    const ctx = canvas?.getContext("2d");
    if (!sec || !fr || !svg || !path || !sl || !msvg || !canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const windows = Array.from(fr.querySelectorAll<SVGGElement>(".scene-window"));
    const layers = Array.from(fr.querySelectorAll<SVGGElement>("[data-depth]"));
    const legs = Array.from(sl.querySelectorAll<SVGGElement>("[data-leg]"));
    const deer = Array.from(sl.querySelectorAll<SVGGElement>("[data-deer]"));
    const hat = sl.querySelector<SVGGElement>("[data-hat]");

    let w = 0;
    let h = 0;
    let len = 0;
    let raf = 0;
    let dustRaf = 0;
    let pinTop = 0;
    let dpr = 1;
    let lastEmit: { x: number; y: number } | null = null;
    let lastTime = 0;
    const sparks: Spark[] = [];

    const layout = () => {
      pinTop = parseFloat(getComputedStyle(fr).top) || 0;
      w = fr.clientWidth;
      h = fr.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      msvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      path.setAttribute("d", flightPath(w, h));
      len = path.getTotalLength();
      lastEmit = null;
      update();
    };

    const show = (el: HTMLElement | null, o: number, dy: number) => {
      if (!el) return;
      el.style.opacity = o.toFixed(3);
      el.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
      el.style.visibility = o < 0.01 ? "hidden" : "visible";
    };

    const renderDust = (now: number) => {
      dustRaf = 0;
      const dt = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 0.016);
      lastTime = now;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.age += dt;
        if (s.age >= s.life) {
          sparks.splice(i, 1);
          continue;
        }
        s.vy += 16 * dt;
        s.vx *= 0.985;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawSparks(ctx, sparks);
      if (sparks.length) dustRaf = requestAnimationFrame(renderDust);
      else lastTime = 0;
    };

    const emit = (from: { x: number; y: number }, to: { x: number; y: number }, scale: number) => {
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      if (dist > w * 0.5) return; // a jump (resize, fast scroll): do not draw a streak
      const n = Math.min(60, Math.round(dist / 3));
      for (let i = 0; i < n && sparks.length < 500; i++) {
        const k = Math.random();
        sparks.push({
          x: from.x + (to.x - from.x) * k + (Math.random() - 0.5) * 10 * scale,
          y: from.y + (to.y - from.y) * k + (Math.random() - 0.5) * 8 * scale,
          vx: (Math.random() - 0.5) * 14,
          vy: Math.random() * 10 + 2,
          age: 0,
          life: 1.1 + Math.random() * 1.3,
          r: (Math.random() * 1.1 + 0.5) * Math.max(0.8, scale * 1.6),
          star: Math.random() < 0.12,
        });
      }
      if (!dustRaf) dustRaf = requestAnimationFrame(renderDust);
    };

    const update = () => {
      raf = 0;
      const rect = sec.getBoundingClientRect();
      const travel = Math.max(1, rect.height - fr.clientHeight);
      const p = clamp((pinTop - rect.top) / travel);

      // Headline drifts up and out; closing call to action arrives at the end.
      const outIntro = clamp(p / 0.22);
      show(introRef.current, 1 - outIntro, -40 * outIntro);
      if (hint.current) hint.current.style.opacity = (1 - clamp(p / 0.06)).toFixed(3);
      const inOutro = clamp((p - 0.8) / 0.16);
      show(outroRef.current, inOutro, 24 * (1 - inOutro));

      // Layers drift at different speeds, so the town has depth.
      const scale = Math.max(w / VB_W, h / VB_H);
      const offset = (w - VB_W * scale) / 2;
      let townShift = 0;
      for (const layer of layers) {
        const shift = -Number(layer.dataset.depth) * DRIFT * p;
        if (layer.dataset.depth === String(DEPTH.town)) townShift = shift;
        layer.setAttribute("transform", `translate(${shift.toFixed(2)} 0)`);
      }

      // Moon rises from behind the mountains.
      if (moon.current) {
        const r = Math.min(w, h) * 0.13;
        const rise = 1 - Math.pow(1 - clamp(p / 0.42), 3);
        const y = h * (0.8 - 0.47 * rise);
        moon.current.setAttribute(
          "transform",
          `translate(${(w * 0.72).toFixed(1)} ${y.toFixed(1)}) scale(${(r / 100).toFixed(4)})`,
        );
      }

      // Sleigh position and heading along the path.
      const t = clamp((p - 0.2) / 0.62);
      const at = t * len;
      const pt = path.getPointAtLength(at);
      const ahead = path.getPointAtLength(Math.min(len, at + 4));
      const behind = path.getPointAtLength(Math.max(0, at - 4));
      const angle = clamp((Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI, -22, 22);
      const s = clamp(w * 0.36, 240, 560) / TEAM_W;
      const visible = t > 0 && t < 1;
      sl.setAttribute(
        "transform",
        `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${angle.toFixed(2)}) scale(${s.toFixed(3)}) translate(${-TEAM_CX} 0)`,
      );
      sl.style.opacity = visible ? "1" : "0";

      // The reindeer gallop with distance travelled, so they stop when you stop.
      if (!still) {
        const phi = (at / Math.max(1, s)) * 0.045;
        for (const leg of legs) {
          const front = leg.dataset.leg === "front";
          const near = leg.dataset.near === "1";
          const swing = Math.sin(phi + (near ? 0 : 0.9) + (front ? 0 : 2.2));
          const a = front ? -58 + 26 * swing : 52 + 24 * swing;
          leg.setAttribute(
            "transform",
            `translate(${leg.dataset.hx} ${leg.dataset.hy}) rotate(${a.toFixed(1)})`,
          );
        }
        for (const d of deer) {
          const i = Number(d.dataset.deer);
          const bob = Math.sin(phi + i * 0.8) * 2.4;
          d.setAttribute("transform", `translate(${d.dataset.x} ${(Number(d.dataset.y) + bob).toFixed(2)})`);
        }
        hat?.setAttribute("transform", `rotate(${(Math.sin(phi * 0.7) * 7).toFixed(2)} 60 -46)`);
      }

      // Gold dust from the back of the runner.
      const rad = (angle * Math.PI) / 180;
      const lx = (EMIT.x - TEAM_CX) * s;
      const ly = EMIT.y * s;
      const ex = pt.x + lx * Math.cos(rad) - ly * Math.sin(rad);
      const ey = pt.y + lx * Math.sin(rad) + ly * Math.cos(rad);
      if (!still && visible && lastEmit) emit(lastEmit, { x: ex, y: ey }, s);
      lastEmit = visible ? { x: ex, y: ey } : null;

      // Light the windows Santa has passed. Map frame x to backdrop x (slice, centred, drifted).
      const sceneX = (pt.x - offset) / scale - townShift;
      for (const win of windows) {
        const lit = String(t > 0 && sceneX >= Number(win.dataset.cx));
        if (win.dataset.lit !== lit) win.dataset.lit = lit;
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const ro = new ResizeObserver(layout);
    ro.observe(fr);
    layout();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(dustRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={section} className="relative h-[300vh]">
      <div
        ref={frame}
        className="sticky top-14 h-[calc(100dvh-3.5rem)] w-full overflow-hidden bg-[linear-gradient(180deg,transparent_0%,rgb(16_23_52/0.7)_40%,#1b2752_74%,#2c3b6c_100%)]"
      >
        {/* The moon sits behind the backdrop, so it rises from behind the mountains. */}
        <svg ref={moonSvg} className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <radialGradient id={`${uid}-halo`}>
              <stop offset="0.5" stopColor="#f6efdc" stopOpacity="0.22" />
              <stop offset="1" stopColor="#f6efdc" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${uid}-moon`} cx="0.4" cy="0.38" r="0.7">
              <stop offset="0" stopColor="#fbf6e8" />
              <stop offset="1" stopColor="#e8dfc6" />
            </radialGradient>
          </defs>
          <g ref={moon}>
            <circle r="210" fill={`url(#${uid}-halo)`} />
            <circle r="100" fill={`url(#${uid}-moon)`} />
            <g fill="#ddd3b8" opacity="0.7">
              <path d="M-52 -30 C -40 -52 -6 -50 -4 -30 C -2 -12 -30 -4 -44 -12 C -54 -16 -56 -24 -52 -30 Z" />
              <path d="M14 14 C 30 6 52 16 48 34 C 44 50 20 52 12 40 C 6 30 6 20 14 14 Z" />
              <circle cx="40" cy="-38" r="9" />
              <circle cx="-30" cy="44" r="7" />
            </g>
          </g>
        </svg>

        <Backdrop uid={uid} />

        <canvas ref={dust} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />

        <svg ref={overlay} className="absolute inset-0 h-full w-full" aria-hidden>
          <path ref={route} fill="none" stroke="none" />
          <g ref={sleigh} style={{ opacity: 0, filter: "drop-shadow(0 0 10px rgb(243 212 142 / 0.22))" }}>
            <Team uid={uid} />
          </g>
        </svg>

        <div ref={introRef} className="absolute inset-x-0 top-[12%] px-5 sm:top-[14%] sm:px-6">
          {intro}
          <p
            ref={hint}
            aria-hidden
            className="mt-12 flex flex-col items-center gap-2 text-center text-[13px] font-medium tracking-wide text-white/55"
          >
            Scroll
            <span className="block h-7 w-px bg-gradient-to-b from-white/50 to-transparent" />
          </p>
        </div>
        <div
          ref={outroRef}
          className="absolute inset-x-0 top-[50%] px-5 sm:px-6"
          style={{ opacity: 0, visibility: "hidden" }}
        >
          {outro}
        </div>
      </div>
    </section>
  );
}
