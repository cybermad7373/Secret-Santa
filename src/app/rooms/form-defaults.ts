import "server-only";

/** Starting values for a new room. */
export function newRoomDefaults(): Record<string, string> {
  return {
    name: "",
    description: "",
    budgetMin: "",
    budgetMax: "",
    currency: "USD",
    location: "",
    adminParticipates: "on",
  };
}

type RoomForForm = {
  name: string;
  description: string | null;
  budgetMin: { toString(): string } | null;
  budgetMax: { toString(): string } | null;
  currency: string;
  location: string | null;
  adminParticipates: boolean;
};

/** A stored room as form values. */
export function roomToFormValues(room: RoomForForm): Record<string, string> {
  const values: Record<string, string> = {
    name: room.name,
    description: room.description ?? "",
    budgetMin: room.budgetMin?.toString() ?? "",
    budgetMax: room.budgetMax?.toString() ?? "",
    currency: room.currency,
    location: room.location ?? "",
  };
  if (room.adminParticipates) values.adminParticipates = "on";
  return values;
}
