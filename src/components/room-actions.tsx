"use client";

import { useActionState } from "react";
import { joinByCodeAction, joinRoomAction, type FormState } from "@/app/rooms/actions";
import { ROOM_LIMITS } from "@/domain/room-rules";
import { SubmitButton } from "./submit-button";
import { Notice, inputClass } from "./room-ui";

export function JoinForm({ token, suggestedName }: { token: string; suggestedName: string }) {
  const [state, action] = useActionState<FormState, FormData>(joinRoomAction, {});
  const error = state.errors?.displayName;
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="token" value={token} />
      {state.message && <Notice tone="error">{state.message}</Notice>}
      <label htmlFor="displayName" className="text-sm font-medium">
        Your name in this room
      </label>
      <input
        id="displayName"
        name="displayName"
        defaultValue={state.values?.displayName ?? suggestedName}
        maxLength={ROOM_LIMITS.displayName}
        autoComplete="name"
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "displayName-error" : "displayName-hint"}
        className={inputClass}
      />
      {error ? (
        <p id="displayName-error" className="text-[13px] text-accent">
          {error}
        </p>
      ) : (
        <p id="displayName-hint" className="text-[13px] text-muted">
          This is what your Santa and the organizer will see. Make it easy to recognise.
        </p>
      )}
      <SubmitButton full pendingLabel="Joining…">
        Join the room
      </SubmitButton>
    </form>
  );
}

export function JoinCodeForm({ compact = false }: { compact?: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(joinByCodeAction, {});
  const error = state.errors?.code;
  return (
    <form action={action} className={`flex flex-col gap-3 ${compact ? "sm:flex-row sm:items-start" : ""}`}>
      <div className="flex flex-1 flex-col gap-2">
        <label htmlFor="code" className={compact ? "sr-only" : "text-sm font-medium"}>
          Room code
        </label>
        <input
          id="code"
          name="code"
          defaultValue={state.values?.code}
          placeholder="ABCD-EFGH"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={12}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "code-error" : undefined}
          className={`${inputClass} font-mono uppercase tracking-[0.16em]`}
        />
        {error && (
          <p id="code-error" className="text-[13px] text-accent">
            {error}
          </p>
        )}
      </div>
      <SubmitButton variant={compact ? "ghost" : "primary"} pendingLabel="Finding…">
        Join
      </SubmitButton>
    </form>
  );
}
