"use client";

import Link from "next/link";
import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/password-policy";
import { Field, FormAlert, linkClass } from "./auth-ui";
import {
  forgotPassword,
  resetPassword,
  signInWithPassword,
  signUp,
  type FormState,
} from "./password-actions";

const EMPTY: FormState = {};
const passwordHint = `At least ${PASSWORD_MIN} characters. A few random words work well.`;

export function PasswordSignInForm({ next }: { next: string }) {
  const [state, action] = useActionState(signInWithPassword, EMPTY);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      {state.error && <FormAlert>{state.error}</FormAlert>}
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        inputMode="email"
        placeholder="you@company.com"
        required
        maxLength={320}
        defaultValue={state.values?.email}
        error={state.fields?.email}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        maxLength={1024}
        error={state.fields?.password}
        aside={
          <Link href="/login/forgot" className={`text-xs ${linkClass}`}>
            Forgot password?
          </Link>
        }
      />
      <SubmitButton full pendingLabel="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}

export function SignUpForm({ next }: { next: string }) {
  const [state, action] = useActionState(signUp, EMPTY);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      {state.error && <FormAlert>{state.error}</FormAlert>}
      <Field
        label="Your name"
        name="name"
        autoComplete="name"
        required
        maxLength={60}
        defaultValue={state.values?.name}
        error={state.fields?.name}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="you@company.com"
        required
        maxLength={320}
        defaultValue={state.values?.email}
        error={state.fields?.email}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={PASSWORD_MIN}
        maxLength={PASSWORD_MAX}
        hint={passwordHint}
        error={state.fields?.password}
      />
      <Field
        label="Repeat password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        maxLength={PASSWORD_MAX}
        error={state.fields?.confirmPassword}
      />
      <SubmitButton full pendingLabel="Creating…">
        Create account
      </SubmitButton>
      <p className="text-center text-[13px] leading-relaxed text-muted">
        We&apos;ll email you a link to confirm your address. Open it in this browser within 30 minutes.
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPassword, EMPTY);
  return (
    <form action={action} className="flex flex-col gap-4">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="you@company.com"
        required
        maxLength={320}
        defaultValue={state.values?.email}
        error={state.fields?.email}
      />
      <SubmitButton full pendingLabel="Sending…">
        Send reset link
      </SubmitButton>
      <p className="text-center text-[13px] leading-relaxed text-muted">
        The link works once, for 15 minutes, and only in this browser.
      </p>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPassword, EMPTY);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      {state.error && <FormAlert>{state.error}</FormAlert>}
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={PASSWORD_MIN}
        maxLength={PASSWORD_MAX}
        hint={passwordHint}
        error={state.fields?.password}
      />
      <Field
        label="Repeat new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        maxLength={PASSWORD_MAX}
        error={state.fields?.confirmPassword}
      />
      <SubmitButton full pendingLabel="Saving…">
        Set password
      </SubmitButton>
      <p className="text-center text-[13px] leading-relaxed text-muted">
        This signs you out on every other device.
      </p>
    </form>
  );
}
