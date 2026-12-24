import { vi } from "vitest";

vi.mock("mongoose", () => {
  class Schema {
    static Types = {
      ObjectId: "ObjectId",
    };

    obj: Record<string, unknown>;
    options: Record<string, unknown>;
    indexes: Array<{ fields: unknown; options: unknown }> = [];

    constructor(
      definition: Record<string, unknown>,
      options: Record<string, unknown>,
    ) {
      this.obj = definition;
      this.options = options;
    }

    index(fields: unknown, options: unknown) {
      this.indexes.push({ fields, options });
    }
  }

  return {
    default: {},
    Schema,
    model: vi.fn(() => ({})),
    models: {},
  };
});

import { MEMBERSHIP_STATUSES } from "@/types/membership";
import { membershipSchema } from "./membership";

describe("Membership model contract", () => {
  const fields = membershipSchema.obj as Record<
    string,
    {
      ref?: string;
      required?: boolean;
      enum?: readonly string[];
      default?: unknown;
    }
  >;

  it("defines required userId, clubId, status, and timestamps", () => {
    expect(fields.userId.ref).toBe("User");
    expect(fields.userId.required).toBe(true);
    expect(fields.clubId.ref).toBe("Club");
    expect(fields.clubId.required).toBe(true);
    expect(fields.status.required).toBe(true);
    expect(fields.status.default).toBe("pending");
    expect(fields.status.enum).toEqual(MEMBERSHIP_STATUSES);
    expect(fields.requestedAt.required).toBe(true);
    expect(fields.respondedAt.default).toBeNull();
    expect(membershipSchema.options).toEqual({ timestamps: true });
  });

  it("enforces a unique compound index on userId and clubId", () => {
    const schemaWithIndexes = membershipSchema as unknown as {
      indexes: Array<{ fields: unknown; options: unknown }>;
    };

    expect(schemaWithIndexes.indexes).toContainEqual({
      fields: { userId: 1, clubId: 1 },
      options: { unique: true },
    });
  });
});
