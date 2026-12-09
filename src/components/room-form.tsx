"use client";

import { useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/app/rooms/actions";
import { DATE_FIELDS, DATE_LABELS } from "@/domain/room-rules";
import { SubmitButton } from "./submit-button";
import { Bezel } from "./ui";
import { Field, Notice, inputClass, textareaClass } from "./room-ui";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

const DATE_HINTS: Record<(typeof DATE_FIELDS)[number], string> = {
  joinDeadline: "Joining closes and the roster locks.",
  dropStart: "Names are drawn by now; people can start leaving gifts.",
  dropEnd: "Last moment to leave a gift.",
  collectionAt: "Everyone picks up their gift.",
  guessOpenAt: "Guessing starts (needs 6+ people; otherwise straight to reveal).",
  revealAt: "Everyone sees who was whose Santa.",
};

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

/** Create / edit room form (SPEC §3.2). */
export function RoomForm({
  action,
  initial,
  timezones,
  hidden = {},
  detectTimezone = false,
  submitLabel,
}: {
  action: Action;
  initial: Record<string, string>;
  timezones: string[];
  hidden?: Record<string, string>;
  detectTimezone?: boolean;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, {});
  // After a failed submit, show exactly what was sent (an unticked checkbox is simply absent).
  const v = state.values ?? initial;
  const e = state.errors ?? {};
  const tzRef = useRef<HTMLSelectElement>(null);

  // New rooms default to the creator's own time zone (SPEC §3.2, R:C3).
  useEffect(() => {
    if (!detectTimezone || !tzRef.current) return;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && timezones.includes(tz)) tzRef.current.value = tz;
  }, [detectTimezone, timezones]);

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

      <Section title="Basics" step="01">
        <Field id="name" label="Room name" error={e.name}>
          <input
            {...aria("name")}
            defaultValue={v.name}
            maxLength={80}
            required
            className={inputClass}
            placeholder="Design team Secret Santa"
          />
        </Field>
        <Field id="description" label="Description (optional)" error={e.description}>
          <textarea
            {...aria("description")}
            defaultValue={v.description}
            maxLength={500}
            className={textareaClass}
            placeholder="Anything people should know: theme, dress code, party plans…"
          />
        </Field>
        <Field
          id="expectedCount"
          label="How many people do you expect? (optional)"
          hint="Only used to show 'joined 9 / 12'."
          error={e.expectedCount}
        >
          <input
            {...aria("expectedCount")}
            defaultValue={v.expectedCount}
            inputMode="numeric"
            className={inputClass}
            placeholder="12"
          />
        </Field>
        <label className="flex items-start gap-3 rounded-2xl bg-white/4 p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
          <input
            type="checkbox"
            name="adminParticipates"
            defaultChecked={v.adminParticipates === "on"}
            className="mt-1 h-4 w-4 accent-[#ff3b5c]"
          />
          <span className="flex flex-col gap-1">
            <span className="text-sm font-medium">I&apos;m taking part too</span>
            <span className="text-xs leading-relaxed text-muted">
              You&apos;ll draw a name like everyone else. Hosting never lets you see who drew whom.
            </span>
          </span>
        </label>
      </Section>

      <Section title="Budget" step="02">
        <div className="grid grid-cols-2 gap-4">
          <Field id="budgetMin" label="Minimum" error={e.budgetMin}>
            <input
              {...aria("budgetMin")}
              defaultValue={v.budgetMin}
              inputMode="decimal"
              className={inputClass}
              placeholder="10"
            />
          </Field>
          <Field id="budgetMax" label="Maximum" error={e.budgetMax}>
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
      </Section>

      <Section title="Dates" step="03">
        <Field
          id="timezone"
          label="Time zone"
          hint="All dates below are in this time zone."
          error={e.timezone}
        >
          <select {...aria("timezone")} ref={tzRef} defaultValue={v.timezone} className={inputClass}>
            {timezones.map((tz) => (
              <option key={tz} value={tz} className="bg-[#0c0d14]">
                {tz.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {DATE_FIELDS.map((f) => (
            <Field key={f} id={f} label={DATE_LABELS[f]} hint={DATE_HINTS[f]} error={e[f]}>
              <input {...aria(f)} type="datetime-local" defaultValue={v[f]} required className={inputClass} />
            </Field>
          ))}
        </div>
      </Section>

      <Section title="Rules" step="04">
        <Field id="location" label="Gift drop spot (optional)" error={e.location}>
          <input
            {...aria("location")}
            defaultValue={v.location}
            maxLength={200}
            className={inputClass}
            placeholder="Shelf by the 3rd floor kitchen"
          />
        </Field>
        <Field
          id="allowedDomains"
          label="Only allow these email domains (optional)"
          hint="For office-only rooms, e.g. company.com. Leave empty to let anyone with the link join."
          error={e.allowedDomains}
        >
          <input
            {...aria("allowedDomains")}
            defaultValue={v.allowedDomains}
            className={inputClass}
            placeholder="company.com"
          />
        </Field>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">How names are drawn</legend>
          <Radio
            name="assignmentMode"
            value="RANDOM"
            checked={v.assignmentMode !== "RING"}
            title="Random"
            body="Anyone can draw anyone (except exclusions). Best for most groups."
          />
          <Radio
            name="assignmentMode"
            value="RING"
            checked={v.assignmentMode === "RING"}
            title="Ring"
            body="One big circle: A gives to B, B to C … back to A. No small loops."
          />
        </fieldset>
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="scoringEnabled"
            defaultChecked={v.scoringEnabled === "on"}
            className="h-4 w-4 accent-[#ff3b5c]"
          />
          Keep score of who guesses their Santa (leaderboard)
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="archiveAfterDays" label="Archive after reveal (days)" error={e.archiveAfterDays}>
            <input
              {...aria("archiveAfterDays")}
              defaultValue={v.archiveAfterDays}
              inputMode="numeric"
              className={inputClass}
            />
          </Field>
          <Field id="archiveMode" label="When archiving" error={e.archiveMode}>
            <select {...aria("archiveMode")} defaultValue={v.archiveMode} className={inputClass}>
              <option value="KEEP_PUBLIC" className="bg-[#0c0d14]">
                Keep the public summary
              </option>
              <option value="DELETE_ALL" className="bg-[#0c0d14]">
                Delete everything
              </option>
            </select>
          </Field>
        </div>
      </Section>

      <div className="flex justify-end">
        <SubmitButton pendingLabel="Saving…">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}

function Section({ title, step, children }: { title: string; step: string; children: React.ReactNode }) {
  return (
    <Bezel coreClassName="flex flex-col gap-5 p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium tracking-tight">{title}</h2>
        <span className="font-mono text-xs text-muted">{step}</span>
      </div>
      {children}
    </Bezel>
  );
}

function Radio({
  name,
  value,
  checked,
  title,
  body,
}: {
  name: string;
  value: string;
  checked: boolean;
  title: string;
  body: string;
}) {
  return (
    <label className="flex items-start gap-3 rounded-2xl bg-white/4 p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] has-[:checked]:shadow-[inset_0_0_0_1px_rgba(255,59,92,0.6)]">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={checked}
        className="mt-1 h-4 w-4 accent-[#ff3b5c]"
      />
      <span className="flex flex-col gap-1">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-xs leading-relaxed text-muted">{body}</span>
      </span>
    </label>
  );
}
