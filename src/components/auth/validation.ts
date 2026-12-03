const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates an email address and returns an actionable error message if invalid.
 */
export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Enter your email address.";
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return "Enter a valid email address, such as name@example.com.";
  }
  return undefined;
}

/**
 * Validates a full name using Unicode-safe checks without restricting to Latin characters.
 */
export function validateName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Enter your full name.";
  }
  if (trimmed.length < 2) {
    return "Full name must be at least 2 characters.";
  }
  return undefined;
}

/**
 * Validates a password against Better Auth's length requirements.
 */
export function validatePassword(
  value: string,
  options: { enforceMinLength?: boolean } = {},
): string | undefined {
  if (!value) {
    return "Enter your password.";
  }
  if (options.enforceMinLength && value.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (value.length > 128) {
    return "Password must be 128 characters or fewer.";
  }
  return undefined;
}
