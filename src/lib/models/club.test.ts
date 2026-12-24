import { vi } from "vitest";

vi.mock("mongoose", () => {
  class Schema {
    static Types = { ObjectId: "ObjectId" };

    constructor(
      public obj: Record<string, unknown>,
      public options?: Record<string, unknown>,
    ) {}
  }

  return {
    default: {},
    Schema,
    model: vi.fn(() => ({})),
    models: {},
  };
});

import { clubSchema } from "./club";

describe("Club model contract", () => {
  it("defines the required Club fields", () => {
    const fields = clubSchema.obj as Record<
      string,
      { required?: boolean; type?: unknown; enum?: readonly string[] }
    >;

    expect(fields.name.required).toBe(true);
    expect(fields.description.required).toBe(true);
    expect(fields.category.required).toBe(true);
    expect(fields.ownerId.required).toBe(true);
  });

  it("exports the club status enum and timestamps contract", () => {
    expect(clubSchema.options).toEqual({ timestamps: true });

    const fields = clubSchema.obj as Record<
      string,
      { enum?: readonly string[]; default?: string }
    >;

    expect(fields.status.enum).toEqual(["draft", "published", "archived"]);
    expect(fields.status.default).toBe("draft");
  });

  it("does not impose undocumented length limits on profile fields", () => {
    const fields = clubSchema.obj as Record<
      string,
      { minlength?: number; maxlength?: number }
    >;

    for (const field of [
      "name",
      "description",
      "category",
      "department",
      "campus",
      "contactDetails",
      "membershipInfo",
    ]) {
      expect(fields[field].minlength).toBeUndefined();
      expect(fields[field].maxlength).toBeUndefined();
    }
  });
});
