import { DATE_FIELDS, DATE_LABELS } from "@/domain/room-rules";
import type { RoomSummary } from "@/server/services/rooms";
import { formatInZone } from "@/lib/zoned-time";
import { Bezel } from "./ui";

export function formatBudget(
  min: { toString(): string } | null,
  max: { toString(): string } | null,
  currency: string,
): string | null {
  if (min === null && max === null) return null;
  let fmt: (n: number) => string;
  try {
    const nf = new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 });
    fmt = (n) => nf.format(n);
  } catch {
    fmt = (n) => `${n} ${currency}`;
  }
  const lo = min !== null ? Number(min.toString()) : null;
  const hi = max !== null ? Number(max.toString()) : null;
  if (lo !== null && hi !== null) return lo === hi ? fmt(lo) : `${fmt(lo)} – ${fmt(hi)}`;
  return lo !== null ? `From ${fmt(lo)}` : `Up to ${fmt(hi!)}`;
}

/** Dates, budget and place, in the room's time zone. Nothing here is secret. */
export function RoomDetails({ room }: { room: RoomSummary }) {
  const budget = formatBudget(room.budgetMin, room.budgetMax, room.currency);
  return (
    <Bezel coreClassName="flex flex-col gap-6 p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-medium tracking-tight">Key dates</h2>
        <span className="text-xs text-muted">Times in {room.timezone.replaceAll("_", " ")}</span>
      </div>
      <ol className="flex flex-col">
        {DATE_FIELDS.map((f) => {
          const d = room[f];
          return (
            <li
              key={f}
              className="flex items-center justify-between gap-4 border-b border-white/6 py-3 last:border-0"
            >
              <span className="text-sm text-muted">{DATE_LABELS[f]}</span>
              <span className="text-right text-sm tabular-nums">
                {d ? formatInZone(d, room.timezone) : "—"}
              </span>
            </li>
          );
        })}
      </ol>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {budget && <Detail label="Budget" value={budget} />}
        {room.location && <Detail label="Gift drop spot" value={room.location} />}
        {room.allowedDomains.length > 0 && (
          <Detail label="Who can join" value={room.allowedDomains.map((d) => `@${d}`).join(", ")} />
        )}
      </dl>
    </Bezel>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-white/4 p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
      <dt className="text-[10px] uppercase tracking-[0.22em] text-muted">{label}</dt>
      <dd className="text-sm">{value}</dd>
    </div>
  );
}
