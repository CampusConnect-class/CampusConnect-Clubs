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

const mockDistinct = jest.fn();
jest.mock("../../../../lib/models/club", () => ({
  __esModule: true,
  default: {
    distinct: (...args: unknown[]) => mockDistinct(...args),
  },
}));

import { GET } from "./route";

describe("GET /api/clubs/options", () => {
  beforeEach(() => {
    mockConnectToDatabase.mockReset().mockResolvedValue({});
    mockDistinct.mockReset().mockImplementation((field: string) => {
      if (field === "category") return Promise.resolve(["Technology"]);
      if (field === "department") return Promise.resolve(["Engineering"]);
      return Promise.resolve(["North", "Health Sciences"]);
    });
  });

  it("returns canonical categories and campus options from published clubs", async () => {
    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(mockDistinct).toHaveBeenCalledWith("category", {
      status: "published",
    });
    expect(data.options.categories).toContain("Technology");
    expect(data.options.campuses).toContain("Main");
    expect(data.options.campuses).toContain("Health Sciences");
    expect(data.options.campuses).not.toContain("North");
  });

  it("returns an API error when filter options cannot be loaded", async () => {
    mockConnectToDatabase.mockRejectedValue(new Error("Database unavailable"));

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error.code).toBe("INTERNAL_ERROR");
  });
});
