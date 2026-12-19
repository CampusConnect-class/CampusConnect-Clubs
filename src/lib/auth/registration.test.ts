import { validateRegistrationInput } from "./registration";

describe("validateRegistrationInput", () => {
  it("rejects non-object bodies", () => {
    expect(validateRegistrationInput(null)).toEqual({
      ok: false,
      message: "Request body must be a JSON object.",
    });
    expect(validateRegistrationInput([])).toEqual({
      ok: false,
      message: "Request body must be a JSON object.",
    });
  });

  it("normalizes email and trims name while ignoring client-supplied role", () => {
    const result = validateRegistrationInput({
      name: "  Campus Student  ",
      email: "  Student@Example.EDU ",
      password: "securePassword123",
      role: "club_officer",
    });

    expect(result).toEqual({
      ok: true,
      data: {
        name: "Campus Student",
        email: "student@example.edu",
        password: "securePassword123",
      },
    });
    if (result.ok) {
      expect("role" in result.data).toBe(false);
    }
  });

  it("rejects missing name, invalid email, and short password", () => {
    const result = validateRegistrationInput({
      name: "   ",
      email: "not-an-email",
      password: "short",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain("Full name is required.");
      expect(result.message).toContain("Enter a valid email address.");
      expect(result.message).toContain("Password must be at least 8 characters.");
    }
  });
});
