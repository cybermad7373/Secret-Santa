"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/rooms/actions";
import { ROOM_LIMITS } from "@/domain/room-rules";
import { SubmitButton } from "./submit-button";
import { Card } from "./ui";
import { Field, Notice, inputClass, textareaClass } from "./room-ui";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

const CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "INR",
  "AUD",
  "CAD",
  "SGD",
  "AED",
  "JPY",
  "CHF",
  "SEK",
  "NZD",
  "ZAR",
];

/**
 * Create / edit room form (SPEC §3.2). No dates: the host moves the room
 * along with one button per step, whenever the group is ready.
 */
export function RoomForm({
  action,
  initial,
  hidden = {},
  showParticipates = true,
  submitLabel,
}: {
  action: Action;
  initial: Record<string, string>;
  hidden?: Record<string, string>;
  /** Taking part is only chosen while the room is a draft. */
  showParticipates?: boolean;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, {});
  // After a failed submit, show exactly what was sent (an unticked checkbox is simply absent).
  const v = state.values ?? initial;
  const e = state.errors ?? {};

  const aria = (name: string) => ({
    id: name,
    name,
    "aria-invalid": e[name] ? true : undefined,
    "aria-describedby": e[name] ? `${name}-error` : undefined,
  });

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      {Object.entries(hidden).map(([k, val]) => (
        <input key={k} type="hidden" name={k} value={val} />
      ))}

      {(state.message || Object.keys(e).length > 0) && (
        <Notice tone="error">{state.message ?? "Some fields need a look — see below."}</Notice>
      )}

      <Section title="The room" step="1">
        <Field id="name" label="Room name" error={e.name}>
          <input
            {...aria("name")}
            defaultValue={v.name}
            maxLength={ROOM_LIMITS.name}
            required
            className={inputClass}
            placeholder="Design team Secret Santa"
          />
        </Field>
        <Field id="description" label="Note for everyone (optional)" error={e.description}>
          <textarea
            {...aria("description")}
            defaultValue={v.description}
            maxLength={ROOM_LIMITS.description}
            className={textareaClass}
            placeholder="Theme, party day, anything people should know…"
          />
        </Field>
        {showParticipates && (
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-white/[0.04] p-4">
            <input
              type="checkbox"
              name="adminParticipates"
              defaultChecked={v.adminParticipates === "on"}
              className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
            />
            <span className="flex flex-col gap-1">
              <span className="text-sm font-medium">I&apos;m taking part too</span>
              <span className="text-xs leading-relaxed text-muted">
                You&apos;ll draw a name like everyone else. Hosting never lets you see who drew whom.
              </span>
            </span>
          </label>
        )}
      </Section>

      <Section title="Budget and place" step="2">
        <div className="grid grid-cols-2 gap-4">
          <Field id="budgetMin" label="Minimum (optional)" error={e.budgetMin}>
            <input
              {...aria("budgetMin")}
              defaultValue={v.budgetMin}
              inputMode="decimal"
              className={inputClass}
              placeholder="10"
            />
          </Field>
          <Field id="budgetMax" label="Maximum (optional)" error={e.budgetMax}>
            <input
              {...aria("budgetMax")}
              defaultValue={v.budgetMax}
              inputMode="decimal"
              className={inputClass}
              placeholder="25"
            />
          </Field>
        </div>
        <Field id="currency" label="Currency" error={e.currency}>
          <input
            {...aria("currency")}
            defaultValue={v.currency}
            list="currencies"
            maxLength={3}
            className={`${inputClass} uppercase`}
          />
          <datalist id="currencies">
            {CURRENCIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
        <Field id="location" label="Where gifts are exchanged (optional)" error={e.location}>
          <input
            {...aria("location")}
            defaultValue={v.location}
            maxLength={ROOM_LIMITS.location}
            className={inputClass}
            placeholder="Office party, 3rd floor"
          />
        </Field>
      </Section>

      <div className="flex justify-end">
        <SubmitButton pendingLabel="Saving…">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}

function Section({ title, step, children }: { title: string; step: string; children: React.ReactNode }) {
  return (
    <Card className="flex flex-col gap-5 p-6 sm:p-8">
      <div className="flex items-baseline gap-3">
        <span className="text-sm font-medium tabular-nums text-subtle">{step}</span>
        <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
      </div>
      {children}
    </Card>
  );
}
