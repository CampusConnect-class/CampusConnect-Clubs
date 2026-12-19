export interface RegistrationInput {
  name: string;
  email: string;
  password: string;
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export function validateRegistrationInput(
  raw: unknown,
): ValidationResult<RegistrationInput> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      message: "Request body must be a JSON object.",
    };
  }

  const record = raw as Record<string, unknown>;
  const errors: string[] = [];

  const rawName = record.name;
  const name = typeof rawName === "string" ? rawName.trim() : "";
  if (!name) {
    errors.push("Full name is required.");
  }

  const rawEmail = record.email;
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  if (!email) {
    errors.push("Email address is required.");
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.push("Enter a valid email address.");
  }

  const rawPassword = record.password;
  const password = typeof rawPassword === "string" ? rawPassword : "";
  if (!password) {
    errors.push("Password is required.");
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }

  if (errors.length > 0) {
    return {
      ok: false,
      message: errors.join(" "),
    };
  }

  return {
    ok: true,
    data: {
      name,
      email,
      password,
    },
  };
}
