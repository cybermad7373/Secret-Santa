import "server-only";
import { DATE_FIELDS, type RoomDates } from "@/domain/room-rules";
import { utcToZonedInput } from "@/lib/zoned-time";

/** IANA zones for the time-zone picker. */
export function timezoneList(): string[] {
  const zones = Intl.supportedValuesOf("timeZone");
  return zones.includes("UTC") ? zones : ["UTC", ...zones];
}

/** Sensible starting values for a new room: joining for a week, reveal about two weeks out. */
export function newRoomDefaults(now = new Date()): Record<string, string> {
  const wall = (days: number, hour: number) => {
    const d = new Date(now.getTime() + days * 86_400_000);
    return `${d.toISOString().slice(0, 10)}T${String(hour).padStart(2, "0")}:00`;
  };
  return {
    name: "",
    description: "",
    expectedCount: "",
    budgetMin: "",
    budgetMax: "",
    currency: "USD",
    timezone: "UTC",
    joinDeadline: wall(7, 18),
    dropStart: wall(10, 9),
    dropEnd: wall(12, 17),
    collectionAt: wall(12, 17),
    guessOpenAt: wall(12, 17),
    revealAt: wall(13, 17),
    location: "",
    allowedDomains: "",
    adminParticipates: "on",
    assignmentMode: "RANDOM",
    scoringEnabled: "on",
    archiveAfterDays: "30",
    archiveMode: "KEEP_PUBLIC",
  };
}

type RoomForForm = RoomDates & {
  name: string;
  description: string | null;
  expectedCount: number | null;
  budgetMin: { toString(): string } | null;
  budgetMax: { toString(): string } | null;
  currency: string;
  timezone: string;
  location: string | null;
  allowedDomains: string[];
  adminParticipates: boolean;
  assignmentMode: string;
  scoringEnabled: boolean;
  archiveAfterDays: number;
  archiveMode: string;
};

/** A stored room as form values, dates shown in the room's own time zone. */
export function roomToFormValues(room: RoomForForm): Record<string, string> {
  const values: Record<string, string> = {
    name: room.name,
    description: room.description ?? "",
    expectedCount: room.expectedCount?.toString() ?? "",
    budgetMin: room.budgetMin?.toString() ?? "",
    budgetMax: room.budgetMax?.toString() ?? "",
    currency: room.currency,
    timezone: room.timezone,
    location: room.location ?? "",
    allowedDomains: room.allowedDomains.join(", "),
    assignmentMode: room.assignmentMode,
    archiveAfterDays: String(room.archiveAfterDays),
    archiveMode: room.archiveMode,
  };
  if (room.adminParticipates) values.adminParticipates = "on";
  if (room.scoringEnabled) values.scoringEnabled = "on";
  for (const f of DATE_FIELDS) values[f] = room[f] ? utcToZonedInput(room[f]!, room.timezone) : "";
  return values;
}
