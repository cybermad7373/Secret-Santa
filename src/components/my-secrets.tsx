"use client";

import { useActionState } from "react";
import { saveCardAction, type FormState } from "@/app/rooms/actions";
import { ROOM_LIMITS } from "@/domain/room-rules";
import { SubmitButton } from "./submit-button";
import { Notice, textareaClass } from "./room-ui";

/**
 * The two things a Santa writes about their receiver, unlocked only after the
 * gift is marked as placed: a description that the whole room sees at the
 * reveal, and a private message only the receiver reads.
 */
export function CardForm({
  roomId,
  roomCode,
  receiverName,
  initialDescription,
  initialMessage,
}: {
  roomId: string;
  roomCode: string;
  receiverName: string;
  initialDescription: string;
  initialMessage: string;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(saveCardAction, {});
  const descriptionError = state.errors?.cardDescription;
  const messageError = state.errors?.cardMessage;
  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="roomId" value={roomId} />
      <input type="hidden" name="roomCode" value={roomCode} />
      <div className="flex flex-col gap-2">
        <label htmlFor="cardDescription" className="text-sm font-medium">
          Describe {receiverName} in a few lines
        </label>
        <textarea
          id="cardDescription"
          name="cardDescription"
          defaultValue={initialDescription}
          maxLength={ROOM_LIMITS.cardDescription}
          rows={3}
          placeholder="What are they like? What will make them smile?"
          aria-invalid={descriptionError ? true : undefined}
          aria-describedby="cardDescription-hint"
          className={textareaClass}
        />
        <p id="cardDescription-hint" className="text-[13px] leading-relaxed text-muted">
          {descriptionError ??
            `Everyone sees this with the pair list at the reveal. Up to ${ROOM_LIMITS.cardDescription} characters.`}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="cardMessage" className="text-sm font-medium">
          Your private message to {receiverName}
        </label>
        <textarea
          id="cardMessage"
          name="cardMessage"
          defaultValue={initialMessage}
          maxLength={ROOM_LIMITS.cardMessage}
          rows={5}
          placeholder="A few warm words, just for them…"
          aria-invalid={messageError ? true : undefined}
          aria-describedby="cardMessage-hint"
          className={`${textareaClass} min-h-32`}
        />
        <p id="cardMessage-hint" className="text-[13px] leading-relaxed text-muted">
          {messageError ??
            `Only ${receiverName} will read this, at the reveal. Up to ${ROOM_LIMITS.cardMessage} characters.`}
        </p>
      </div>
      {state.message && <Notice tone={state.errors ? "error" : "success"}>{state.message}</Notice>}
      <div>
        <SubmitButton variant="ghost" pendingLabel="Saving…">
          Save card
        </SubmitButton>
      </div>
    </form>
  );
}
