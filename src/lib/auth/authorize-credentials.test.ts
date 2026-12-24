import { vi } from "vitest";
import { connectToDatabase } from "../database";
import { findUserForAuthentication } from "../models/user";
import { verifyPassword } from "../password";
import { authorizeCredentials } from "./authorize-credentials";

vi.mock("../database", () => ({
  connectToDatabase: vi.fn(),
}));
vi.mock("../models/user", () => ({
  findUserForAuthentication: vi.fn(),
}));
vi.mock("../password", () => ({
  verifyPassword: vi.fn(),
}));

const mockConnect = vi.mocked(connectToDatabase);
const mockFindUser = vi.mocked(findUserForAuthentication);
const mockVerifyPassword = vi.mocked(verifyPassword);

describe("authorizeCredentials", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects malformed credentials without connecting to the database", async () => {
    await expect(
      authorizeCredentials({ email: "student@example.edu" }),
    ).resolves.toBeNull();

    expect(mockConnect).not.toHaveBeenCalled();
    expect(mockFindUser).not.toHaveBeenCalled();
  });

  it("normalizes email and returns only safe session fields for a valid password", async () => {
    mockFindUser.mockResolvedValue({
      id: "user-123",
      name: "Campus Student",
      email: "student@example.edu",
      role: "student",
      passwordHash: "stored-hash",
    });
    mockVerifyPassword.mockResolvedValue(true);

    await expect(
      authorizeCredentials({
        email: "  Student@Example.edu ",
        password: "correct password",
      }),
    ).resolves.toEqual({
      id: "user-123",
      name: "Campus Student",
      email: "student@example.edu",
      role: "student",
    });

    expect(mockConnect).toHaveBeenCalledTimes(1);
    expect(mockFindUser).toHaveBeenCalledWith("student@example.edu");
    expect(mockVerifyPassword).toHaveBeenCalledWith(
      "correct password",
      "stored-hash",
    );
  });

  it("rejects an incorrect password", async () => {
    mockFindUser.mockResolvedValue({
      id: "user-123",
      name: "Campus Student",
      email: "student@example.edu",
      role: "student",
      passwordHash: "stored-hash",
    });
    mockVerifyPassword.mockResolvedValue(false);

    await expect(
      authorizeCredentials({
        email: "student@example.edu",
        password: "incorrect password",
      }),
    ).resolves.toBeNull();
  });
});
