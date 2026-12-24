import { vi } from "vitest";

vi.mock("mongoose", () => {
  class Schema {
    obj: Record<string, unknown>;
    options: Record<string, unknown>;

    constructor(
      definition: Record<string, unknown>,
      options: Record<string, unknown>,
    ) {
      this.obj = definition;
      this.options = options;
    }
  }

  return {
    default: {},
    Schema,
    model: vi.fn(() => ({})),
    models: {},
  };
});

import { userSchema } from "./user";

describe("User model contract", () => {
  const fields = userSchema.obj as Record<
    string,
    {
      lowercase?: boolean;
      default?: string;
      enum?: readonly string[];
      required?: boolean;
      select?: boolean;
      trim?: boolean;
      unique?: boolean;
    }
  >;

  it("normalizes unique email and defaults new accounts to student", () => {
    expect(fields.name.required).toBe(true);
    expect(fields.email.required).toBe(true);
    expect(fields.email.trim).toBe(true);
    expect(fields.email.lowercase).toBe(true);
    expect(fields.email.unique).toBe(true);
    expect(fields.passwordHash.required).toBe(true);
    expect(fields.role.default).toBe("student");
    expect(fields.role.enum).toEqual(["student", "club_officer"]);
  });

  it("keeps password hashes out of default selections and serialized users", () => {
    const options = userSchema.options as {
      toJSON: {
        transform: (
          document: unknown,
          returned: Record<string, unknown>,
        ) => Record<string, unknown>;
      };
      toObject: {
        transform: (
          document: unknown,
          returned: Record<string, unknown>,
        ) => Record<string, unknown>;
      };
    };

    expect(fields.passwordHash.select).toBe(false);
    expect(
      options.toJSON.transform({}, {
        email: "student@example.edu",
        passwordHash: "hashed-password",
      }),
    ).not.toHaveProperty("passwordHash");
    expect(
      options.toObject.transform({}, {
        email: "student@example.edu",
        passwordHash: "hashed-password",
      }),
    ).not.toHaveProperty("passwordHash");
  });
});
