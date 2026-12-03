"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { FormAlert, TextField } from "./form-field";
import { PasswordField } from "./password-field";
import { validateEmail, validateName, validatePassword } from "./validation";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
}

/**
 * Client-side registration form backed by Better Auth email/password sign-up.
 */
export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (errors.name && !validateName(value)) {
      setErrors((prev) => ({ ...prev, name: undefined }));
    }
  }

  function handleEmailChange(value: string) {
    setEmail(value);
    if (errors.email && !validateEmail(value)) {
      setErrors((prev) => ({ ...prev, email: undefined }));
    }
  }

  function handlePasswordChange(value: string) {
    setPassword(value);
    if (errors.password && !validatePassword(value, { enforceMinLength: true })) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
  }

  function handleBlur(field: keyof RegisterErrors) {
    if (field === "name" && name.length > 0) {
      setErrors((prev) => ({ ...prev, name: validateName(name) }));
    }
    if (field === "email" && email.length > 0) {
      setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
    }
    if (field === "password" && password.length > 0) {
      setErrors((prev) => ({
        ...prev,
        password: validatePassword(password, { enforceMinLength: true }),
      }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const nextErrors: RegisterErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password, { enforceMinLength: true }),
    };

    if (nextErrors.name || nextErrors.email || nextErrors.password) {
      setErrors(nextErrors);
      if (nextErrors.name) {
        nameRef.current?.focus();
      } else if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.password) {
        passwordRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setIsPending(true);

    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (error) {
        setServerError(error.message || "Unable to create your account.");
        setIsPending(false);
        requestAnimationFrame(() => alertRef.current?.focus());
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setServerError("Unable to create your account right now. Please try again.");
      setIsPending(false);
      requestAnimationFrame(() => alertRef.current?.focus());
    }
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <FormAlert message={serverError} alertRef={alertRef} />

      <TextField
        id="name"
        name="name"
        label="Full name"
        type="text"
        autoComplete="name"
        enterKeyHint="next"
        placeholder="Alex Rivera"
        value={name}
        error={errors.name}
        inputRef={nameRef}
        onChange={handleNameChange}
        onBlur={() => handleBlur("name")}
      />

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
        autoComplete="new-password"
        helperText="Use at least 8 characters."
        minLength={8}
        value={password}
        error={errors.password}
        inputRef={passwordRef}
        onChange={handlePasswordChange}
        onBlur={() => handleBlur("password")}
      />

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-zinc-900 px-4 py-2.5 text-base font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-zinc-100"
      >
        {isPending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
