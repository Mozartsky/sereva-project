"use client";

import { useState, type RefObject } from "react";

interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  value: string;
  error?: string;
  helperText?: string;
  minLength?: number;
  maxLength?: number;
  inputRef?: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onBlur: () => void;
}

/**
 * Accessible password input with an explicit show/hide toggle and helper/error wiring.
 */
export function PasswordField({
  id,
  name,
  label,
  autoComplete,
  value,
  error,
  helperText,
  minLength,
  maxLength = 128,
  inputRef,
  onChange,
  onBlur,
}: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const warningId = `${id}-toggle-warning`;
  const describedBy = [helperId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
        >
          {label}{" "}
          <span aria-hidden="true" className="text-red-600 dark:text-red-400">
            *
          </span>
        </label>
        <button
          type="button"
          aria-pressed={showPassword}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-describedby={warningId}
          onClick={() => setShowPassword((prev) => !prev)}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-zinc-100"
        >
          {showPassword ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="size-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"
              />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="size-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
              />
            </svg>
          )}
          <span>{showPassword ? "Hide" : "Show"}</span>
        </button>
      </div>

      <span id={warningId} className="sr-only">
        Warning: this will display your password on the screen.
      </span>

      <input
        ref={inputRef}
        id={id}
        name={name}
        type={showPassword ? "text" : "password"}
        autoComplete={autoComplete}
        enterKeyHint="done"
        minLength={minLength}
        maxLength={maxLength}
        required
        value={value}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        className={`min-h-12 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-zinc-950 transition-colors placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus-visible:outline-zinc-100 ${
          error
            ? "border-red-600 dark:border-red-500"
            : "border-zinc-400 hover:border-zinc-600 dark:border-zinc-700 dark:hover:border-zinc-500"
        }`}
      />

      {helperText ? (
        <p id={helperId} className="text-xs text-zinc-600 dark:text-zinc-400">
          {helperText}
        </p>
      ) : null}

      {error ? (
        <p
          id={errorId}
          role="status"
          aria-live="polite"
          className="flex items-center gap-1.5 text-sm text-red-700 dark:text-red-400"
        >
          <span aria-hidden="true">!</span>
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
