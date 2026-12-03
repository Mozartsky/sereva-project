"use client";

import type { HTMLInputTypeAttribute, InputHTMLAttributes, RefObject } from "react";

interface TextFieldProps {
  id: string;
  name: string;
  label: string;
  type?: HTMLInputTypeAttribute;
  autoComplete: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  enterKeyHint?: InputHTMLAttributes<HTMLInputElement>["enterKeyHint"];
  spellCheck?: boolean;
  autoCapitalize?: string;
  autoCorrect?: string;
  placeholder?: string;
  value: string;
  error?: string;
  required?: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onBlur: () => void;
}

/**
 * Accessible labeled text/email input field with inline error feedback.
 */
export function TextField({
  id,
  name,
  label,
  type = "text",
  autoComplete,
  inputMode,
  enterKeyHint = "next",
  spellCheck,
  autoCapitalize,
  autoCorrect,
  placeholder,
  value,
  error,
  required = true,
  inputRef,
  onChange,
  onBlur,
}: TextFieldProps) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
      >
        {label}
        {required ? (
          <>
            {" "}
            <span aria-hidden="true" className="text-red-600 dark:text-red-400">
              *
            </span>
          </>
        ) : null}
      </label>

      <input
        ref={inputRef}
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        enterKeyHint={enterKeyHint}
        spellCheck={spellCheck}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        placeholder={placeholder}
        required={required}
        value={value}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={errorId}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        className={`min-h-12 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-zinc-950 transition-colors placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus-visible:outline-zinc-100 ${
          error
            ? "border-red-600 dark:border-red-500"
            : "border-zinc-400 hover:border-zinc-600 dark:border-zinc-700 dark:hover:border-zinc-500"
        }`}
      />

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

interface FormAlertProps {
  message: string | null;
  alertRef?: RefObject<HTMLDivElement | null>;
}

/**
 * Accessible alert banner for form submission errors.
 */
export function FormAlert({ message, alertRef }: FormAlertProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      ref={alertRef}
      tabIndex={-1}
      role="alert"
      aria-live="assertive"
      className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white dark:bg-red-500"
      >
        !
      </span>
      <span>{message}</span>
    </div>
  );
}
