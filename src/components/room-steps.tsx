"use client";

import { useActionState, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { roomStepAction, type FormState } from "@/app/rooms/actions";
import type { RoomStatus } from "@/domain/lifecycle";
import { SubmitButton } from "./submit-button";
import { Notice, inputClass } from "./room-ui";
import { Card, buttonPrimary, buttonSecondary, textAction } from "./ui";

/**
 * The host's control panel: where the room is, and one button for the next
 * step. Each step happens once, only after the one before it, and only after
 * the host confirms in a dialog. The server checks all of this again.
 */

type StepId = "publish" | "freeze" | "draw" | "reveal" | "close";

const TRACK: { status: RoomStatus; label: string }[] = [
  { status: "OPEN", label: "Joining" },
  { status: "LOCKED", label: "Frozen" },
  { status: "ASSIGNED", label: "Names drawn" },
  { status: "REVEALED", label: "Revealed" },
  { status: "ARCHIVED", label: "Closed" },
];

const ORDER: RoomStatus[] = ["DRAFT", "OPEN", "LOCKED", "ASSIGNED", "REVEALED", "ARCHIVED"];

export type Progress = { total: number; acknowledged: number; giftsPlaced: number; cards: number };

type StepCopy = {
  id: StepId;
  button: string;
  title: string;
  body: ReactNode;
  confirm: string;
  /** Why the button is disabled right now, if it is. */
  blocked?: string;
};

function nextStep(status: RoomStatus, count: number, p: Progress | null): StepCopy | null {
  const people = `${count} ${count === 1 ? "person" : "people"}`;
  switch (status) {
    case "DRAFT":
      return {
        id: "publish",
        button: "Open room for joining",
        title: "Open the room?",
        body: "You'll get an invite link, a QR code and a room code to share. People can join until you freeze the room.",
        confirm: "Yes, open it",
      };
    case "OPEN":
      return {
        id: "freeze",
        button: "Freeze the room",
        title: `Freeze the room with ${people}?`,
        body: (
          <>
            Nobody can join, leave or be removed after this.
            <br />
            <strong className="text-foreground">You can&apos;t unfreeze it.</strong>
          </>
        ),
        confirm: "Yes, freeze",
        blocked: count < 3 ? "You need at least 3 people before you can freeze the room." : undefined,
      };
    case "LOCKED":
      return {
        id: "draw",
        button: "Draw names",
        title: `Draw names for ${people}?`,
        body: (
          <>
            Everyone gets one person to give a gift to, picked at random. The pairs are encrypted: nobody, not
            even you as host, can see who drew whom until the reveal.
            <br />
            <strong className="text-foreground">Names can&apos;t be drawn again.</strong>
          </>
        ),
        confirm: "Yes, draw names",
      };
    case "ASSIGNED":
      return {
        id: "reveal",
        button: "Reveal the Santas",
        title: "Reveal who was whose Santa?",
        body: (
          <>
            Everyone sees the full pair list with each Santa&apos;s description of their receiver, and
            opens the private message their Santa wrote. Cards can&apos;t be changed after this.
            {p && (
              <span className="mt-3 block rounded-xl bg-white/[0.04] px-3 py-2 text-[13px]">
                {p.acknowledged} of {p.total} have seen their match · {p.giftsPlaced} of {p.total} gifts
                placed · {p.cards} of {p.total} cards written
              </span>
            )}
            <strong className="mt-3 block text-foreground">This can&apos;t be undone.</strong>
          </>
        ),
        confirm: "Yes, reveal",
      };
    case "REVEALED":
      return {
        id: "close",
        button: "Close the room",
        title: "Close the room?",
        body: (
          <>
            The room becomes read-only. Everyone can still see the reveal and the message their Santa left.
            <br />
            <strong className="text-foreground">This can&apos;t be undone.</strong>
          </>
        ),
        confirm: "Yes, close it",
      };
    default:
      return null;
  }
}

export function HostSteps({
  roomId,
  roomCode,
  roomName,
  status,
  activeCount,
  progress,
  canCancel,
}: {
  roomId: string;
  roomCode: string;
  roomName: string;
  status: RoomStatus;
  activeCount: number;
  progress: Progress | null;
  canCancel: boolean;
}) {
  const step = nextStep(status, activeCount, progress);
  const at = ORDER.indexOf(status);

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-[-0.015em]">Host controls</h2>
        <p className="text-sm leading-relaxed text-muted">
          Move the room along whenever your group is ready. Each step happens once and can&apos;t be undone.
        </p>
      </div>

      {status !== "CANCELLED" && (
        <ol className="grid grid-cols-5 gap-1.5" aria-label="Room progress">
          {TRACK.map((t) => {
            const i = ORDER.indexOf(t.status);
            const state = i < at ? "done" : i === at ? "current" : "todo";
            return (
              <li
                key={t.status}
                className="flex flex-col gap-2"
                aria-current={state === "current" ? "step" : undefined}
              >
                <span
                  className={`h-1.5 rounded-full ${
                    state === "todo" ? "bg-white/[0.08]" : state === "current" ? "bg-accent" : "bg-success"
                  }`}
                />
                <span
                  className={`text-[11px] font-medium leading-tight sm:text-xs ${
                    state === "todo" ? "text-subtle" : "text-foreground"
                  }`}
                >
                  {state === "done" && <span aria-hidden>✓ </span>}
                  {t.label}
                  <span className="sr-only">
                    {state === "done" ? " (done)" : state === "current" ? " (now)" : ""}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {progress && status === "ASSIGNED" && (
        <dl className="grid gap-3 sm:grid-cols-3">
          <Stat label="Seen their match" value={`${progress.acknowledged} / ${progress.total}`} />
          <Stat label="Gifts placed" value={`${progress.giftsPlaced} / ${progress.total}`} />
          <Stat label="Cards written" value={`${progress.cards} / ${progress.total}`} />
        </dl>
      )}
      {progress && (status === "OPEN" || status === "LOCKED") && (
        <dl className="grid gap-3 sm:max-w-[12rem]">
          <Stat label="People in" value={String(progress.total)} />
        </dl>
      )}

      {step && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <StepButton roomId={roomId} roomCode={roomCode} step={step} />
          {canCancel && <CancelRoom roomId={roomId} roomCode={roomCode} roomName={roomName} />}
        </div>
      )}
      {step?.blocked && <p className="-mt-3 text-[13px] text-muted">{step.blocked}</p>}
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-2xl bg-white/[0.04] p-4">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

const dialogClass =
  "m-auto w-[min(92vw,28rem)] rounded-[22px] bg-surface p-0 text-foreground shadow-[0_0_0_1px_var(--line),0_24px_64px_rgb(0_0_0/0.5)] backdrop:bg-black/60 backdrop:backdrop-blur-sm";

function StepButton({ roomId, roomCode, step }: { roomId: string; roomCode: string; step: StepCopy }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action] = useActionState<FormState, FormData>(roomStepAction, {});

  return (
    <>
      <button
        type="button"
        className={buttonPrimary}
        onClick={() => dialog.current?.showModal()}
        disabled={Boolean(step.blocked)}
      >
        {step.button}
      </button>
      <dialog ref={dialog} className={dialogClass} aria-labelledby={`step-${step.id}-title`}>
        <form action={action} className="flex flex-col gap-4 p-6 sm:p-7">
          <input type="hidden" name="roomId" value={roomId} />
          <input type="hidden" name="roomCode" value={roomCode} />
          <input type="hidden" name="step" value={step.id} />
          <h3 id={`step-${step.id}-title`} className="text-lg font-semibold tracking-[-0.01em]">
            {step.title}
          </h3>
          <div className="text-sm leading-relaxed text-muted">{step.body}</div>
          {state.message && <Notice tone="error">{state.message}</Notice>}
          <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" className={buttonSecondary} onClick={() => dialog.current?.close()}>
              Not yet
            </button>
            <SubmitButton pendingLabel="Working…">{step.confirm}</SubmitButton>
          </div>
        </form>
      </dialog>
    </>
  );
}

function CancelRoom({ roomId, roomCode, roomName }: { roomId: string; roomCode: string; roomName: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action] = useActionState<FormState, FormData>(roomStepAction, {});
  const [typed, setTyped] = useState("");
  const matches = typed.trim().toLowerCase() === roomName.trim().toLowerCase();

  return (
    <>
      <button
        type="button"
        className={`${textAction} hover:text-accent`}
        onClick={() => dialog.current?.showModal()}
      >
        Cancel room
      </button>
      <dialog ref={dialog} className={dialogClass} aria-labelledby="cancel-title">
        <form action={action} className="flex flex-col gap-4 p-6 sm:p-7">
          <input type="hidden" name="roomId" value={roomId} />
          <input type="hidden" name="roomCode" value={roomCode} />
          <input type="hidden" name="step" value="cancel" />
          <h3 id="cancel-title" className="text-lg font-semibold tracking-[-0.01em]">
            Cancel this room for everyone?
          </h3>
          <p className="text-sm leading-relaxed text-muted">
            The draw and cards are deleted for good. Nobody will be able to use the room again.
          </p>
          <label htmlFor="confirmName" className="text-sm font-medium">
            Type <span className="font-semibold text-foreground">{roomName}</span> to confirm
          </label>
          <input
            id="confirmName"
            name="confirmName"
            autoComplete="off"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            className={inputClass}
          />
          {state.message && <Notice tone="error">{state.message}</Notice>}
          <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" className={buttonSecondary} onClick={() => dialog.current?.close()}>
              Keep the room
            </button>
            <button type="submit" disabled={!matches} className={`${buttonPrimary} !bg-accent !text-white`}>
              Cancel room
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

/** A submit button that asks first. For small, reversible-feeling actions like leave or remove. */
export function ConfirmSubmit({
  question,
  children,
  ...rest
}: { question: string; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="submit"
      {...rest}
      onClick={(e) => {
        if (!window.confirm(question)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
