import type { NextRequest } from "next/server";

jest.mock("mongoose", () => {
  class ValidationError extends Error {}
  return {
    __esModule: true,
    default: {
      Error: { ValidationError },
    },
  };
});

jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((body: unknown, init?: { status?: number }) => ({
      status: init?.status ?? 200,
      json: async () => body,
    })),
  },
}));

const mockConnectToDatabase = jest.fn();
jest.mock("../../../../lib/database", () => ({
  connectToDatabase: () => mockConnectToDatabase(),
}));

const mockHashPassword = jest.fn();
jest.mock("../../../../lib/password", () => ({
  hashPassword: (...args: unknown[]) => mockHashPassword(...args),
}));

const mockLean = jest.fn();
const mockFindOne = jest.fn((..._args: unknown[]) => ({ lean: mockLean }));
const mockCreate = jest.fn<Promise<unknown>, unknown[]>();
jest.mock("../../../../lib/models/user", () => ({
  __esModule: true,
  default: {
    findOne: (...args: unknown[]) => mockFindOne(...args),
    create: (...args: unknown[]) => mockCreate(...args),
  },
}));

import { POST } from "./route";

function createJsonRequest(body: unknown): NextRequest {
  return {
    json: async () => body,
  } as unknown as NextRequest;
}

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    mockConnectToDatabase.mockReset();
    mockHashPassword.mockReset();
    mockLean.mockReset();
    mockFindOne.mockClear();
    mockCreate.mockReset();
  });

  it("returns 400 when body is invalid JSON", async () => {
    const request = {
      json: async () => {
        throw new SyntaxError("Unexpected token");
      },
    } as unknown as NextRequest;

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data).toEqual({
      error: {
        code: "INVALID_JSON",
        message: "Request body must be valid JSON.",
      },
    });
  });

  it("returns 400 for invalid registration fields", async () => {
    const response = await POST(
      createJsonRequest({
        name: " ",
        email: "invalid",
        password: "short",
      }),
    );
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error.code).toBe("VALIDATION_ERROR");
    expect(mockConnectToDatabase).not.toHaveBeenCalled();
  });

  it("returns 409 when email is already registered", async () => {
    mockLean.mockResolvedValue({ _id: "existing-1" });

    const response = await POST(
      createJsonRequest({
        name: "Ada Student",
        email: "Ada@Campus.edu",
        password: "securePassword123",
      }),
    );
    const data = await response.json();

    expect(mockFindOne).toHaveBeenCalledWith({ email: "ada@campus.edu" });
    expect(response.status).toBe(409);
    expect(data).toEqual({
      error: {
        code: "EMAIL_IN_USE",
        message: "An account with this email already exists.",
      },
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("creates a student user, ignores client role, and omits passwordHash", async () => {
    mockLean.mockResolvedValue(null);
    mockHashPassword.mockResolvedValue("$2b$12$hashed");
    mockCreate.mockResolvedValue({
      _id: { toString: () => "user-123" },
      name: "Ada Student",
      email: "ada@campus.edu",
      role: "student",
      passwordHash: "$2b$12$hashed",
    });

    const response = await POST(
      createJsonRequest({
        name: "  Ada Student  ",
        email: "  ADA@CAMPUS.EDU ",
        password: "securePassword123",
        role: "club_officer",
      }),
    );
    const data = await response.json();

    expect(mockHashPassword).toHaveBeenCalledWith("securePassword123");
    expect(mockCreate).toHaveBeenCalledWith({
      name: "Ada Student",
      email: "ada@campus.edu",
      passwordHash: "$2b$12$hashed",
      role: "student",
    });
    expect(response.status).toBe(201);
    expect(data).toEqual({
      user: {
        id: "user-123",
        name: "Ada Student",
        email: "ada@campus.edu",
        role: "student",
      },
    });
    expect(data.user.passwordHash).toBeUndefined();
  });

  it("returns 409 on MongoDB duplicate-key race condition", async () => {
    mockLean.mockResolvedValue(null);
    mockHashPassword.mockResolvedValue("$2b$12$hashed");
    mockCreate.mockRejectedValue({ code: 11000 });

    const response = await POST(
      createJsonRequest({
        name: "Ada Student",
        email: "ada@campus.edu",
        password: "securePassword123",
      }),
    );
    const data = await response.json();

    expect(response.status).toBe(409);
    expect(data.error.code).toBe("EMAIL_IN_USE");
  });
});
