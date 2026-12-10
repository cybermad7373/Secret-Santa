import type { RoomSummary } from "@/server/services/rooms";
import { Card } from "./ui";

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

/** Budget and place. Nothing here is secret. */
export function RoomDetails({ room }: { room: RoomSummary }) {
  const budget = formatBudget(room.budgetMin, room.budgetMax, room.currency);
  if (!budget && !room.location) return null;
  return (
    <Card className="flex flex-col gap-4 p-6 sm:p-8">
      <h2 className="text-lg font-semibold tracking-[-0.01em]">Details</h2>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {budget && <Detail label="Budget" value={budget} />}
        {room.location && <Detail label="Where gifts are exchanged" value={room.location} />}
      </dl>
    </Card>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-white/[0.04] p-4">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  );
}
