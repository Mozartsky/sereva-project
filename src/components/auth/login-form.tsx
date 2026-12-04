"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { DemoLaunchButton } from "./demo-launch-button";
import { FormAlert, TextField } from "./form-field";
import { PasswordField } from "./password-field";
import { validateEmail, validatePassword } from "./validation";

interface LoginErrors {
  email?: string;
  password?: string;
}

/**
 * Client-side sign-in form backed by Better Auth email/password authentication,
 * paired with a 1-click Demo Workspace launcher for rapid evaluation.
 */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  function handleEmailChange(value: string) {
    setEmail(value);
    if (errors.email && !validateEmail(value)) {
      setErrors((prev) => ({ ...prev, email: undefined }));
    }
  }

  function handlePasswordChange(value: string) {
    setPassword(value);
    if (errors.password && !validatePassword(value)) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
  }

  function handleBlur(field: keyof LoginErrors) {
    if (field === "email" && email.length > 0) {
      setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
    }
    if (field === "password" && password.length > 0) {
      setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const nextErrors: LoginErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    };

    if (nextErrors.email || nextErrors.password) {
      setErrors(nextErrors);
      if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.password) {
        passwordRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setIsPending(true);

    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe,
      });

      if (error) {
        setServerError(error.message || "Invalid email or password.");
        setIsPending(false);
        requestAnimationFrame(() => alertRef.current?.focus());
        return;
      }

      router.push("/workspace");
      router.refresh();
    } catch {
      setServerError("Unable to sign in right now. Please try again.");
      setIsPending(false);
      requestAnimationFrame(() => alertRef.current?.focus());
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        method="post"
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-5"
      >
        <FormAlert message={serverError} alertRef={alertRef} />

        <TextField
          id="email"
          name="email"
          label="Email"
          type="email"
          autoComplete="username"
          inputMode="email"
          enterKeyHint="next"
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          placeholder="you@example.com"
          value={email}
          error={errors.email}
          inputRef={emailRef}
          onChange={handleEmailChange}
          onBlur={() => handleBlur("email")}
        />

        <PasswordField
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          value={password}
          error={errors.password}
          inputRef={passwordRef}
          onChange={handlePasswordChange}
          onBlur={() => handleBlur("password")}
        />

        <div className="flex items-center gap-2.5">
          <input
            id="remember-me"
            name="rememberMe"
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            className="size-4 shrink-0 rounded border-linen-strong accent-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          />
          <label
            htmlFor="remember-me"
            className="py-1 text-sm text-ink-soft select-none"
          >
            Keep me signed in
          </label>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-1 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-sage px-4 py-2.5 text-base font-semibold text-white shadow-xs transition-colors hover:bg-sage-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-1 border-t border-linen" />
        <span className="px-3 text-xs font-medium tracking-wide text-ink-muted uppercase">
          Or explore instantly
        </span>
        <div className="flex-1 border-t border-linen" />
      </div>

      <DemoLaunchButton
        variant="secondary"
        label="Try Demo Account (7-Day Preloaded Data)"
        className="w-full"
      />
    </div>
  );
}
