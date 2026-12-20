jest.mock("mongoose", () => ({
  __esModule: true,
  default: {
    Types: {
      ObjectId: {
        isValid: (value: string) => /^[a-f0-9]{24}$/i.test(value),
      },
    },
  },
}));

jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((body: unknown, init?: { status?: number }) => ({
      status: init?.status ?? 200,
      json: async () => body,
    })),
  },
}));

const mockRequireRole = jest.fn();
jest.mock("../../../../../../lib/auth/authorization", () => ({
  requireRole: (...args: unknown[]) => mockRequireRole(...args),
}));

const mockConnectToDatabase = jest.fn();
jest.mock("../../../../../../lib/database", () => ({
  connectToDatabase: () => mockConnectToDatabase(),
}));

const mockClubLean = jest.fn();
const mockClubFindById = jest.fn<{ lean: typeof mockClubLean }, unknown[]>(
  () => ({ lean: mockClubLean }),
);
jest.mock("../../../../../../lib/models/club", () => ({
  __esModule: true,
  default: {
    findById: (...args: unknown[]) => mockClubFindById(...args),
  },
}));

const mockMembershipFindOne = jest.fn();
jest.mock("../../../../../../lib/models/membership", () => ({
  __esModule: true,
  default: {
    findOne: (...args: unknown[]) => mockMembershipFindOne(...args),
  },
}));

import { PATCH } from "./route";

const VALID_CLUB_ID = "507f1f77bcf86cd799439011";
const VALID_MEMBERSHIP_ID = "507f1f77bcf86cd799439022";

function createRequest(body: unknown) {
  return {
    json: async () => body,
  } as unknown as Request;
}

describe("PATCH /api/clubs/[id]/membership/[membershipId]", () => {
  beforeEach(() => {
    mockRequireRole.mockReset();
    mockConnectToDatabase.mockReset();
    mockClubLean.mockReset();
    mockMembershipFindOne.mockReset();
  });

  it("returns 403 when officer does not own the club", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "officer-1", role: "club_officer" },
    });
    mockClubLean.mockResolvedValue({
      _id: VALID_CLUB_ID,
      name: "Robotics Club",
      ownerId: { toString: () => "other-officer" },
    });

    const response = await PATCH(createRequest({ status: "approved" }), {
      params: Promise.resolve({
        id: VALID_CLUB_ID,
        membershipId: VALID_MEMBERSHIP_ID,
      }),
    });

    expect(response.status).toBe(403);
  });

  it("returns 400 when review status is invalid", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "officer-1", role: "club_officer" },
    });

    const response = await PATCH(createRequest({ status: "withdrawn" }), {
      params: Promise.resolve({
        id: VALID_CLUB_ID,
        membershipId: VALID_MEMBERSHIP_ID,
      }),
    });

    expect(response.status).toBe(400);
  });

  it("returns 409 when reviewing a non-pending request", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "officer-1", role: "club_officer" },
    });
    mockClubLean.mockResolvedValue({
      _id: VALID_CLUB_ID,
      name: "Robotics Club",
      ownerId: { toString: () => "officer-1" },
    });
    mockMembershipFindOne.mockResolvedValue({ status: "approved" });

    const response = await PATCH(createRequest({ status: "rejected" }), {
      params: Promise.resolve({
        id: VALID_CLUB_ID,
        membershipId: VALID_MEMBERSHIP_ID,
      }),
    });

    expect(response.status).toBe(409);
  });

  it("approves a pending request for the owning officer and returns 200", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "officer-1", role: "club_officer" },
    });
    mockClubLean.mockResolvedValue({
      _id: VALID_CLUB_ID,
      name: "Robotics Club",
      ownerId: { toString: () => "officer-1" },
    });
    const save = jest.fn().mockResolvedValue(undefined);
    const membership = {
      _id: VALID_MEMBERSHIP_ID,
      clubId: VALID_CLUB_ID,
      status: "pending",
      requestedAt: new Date("2026-01-01T10:00:00.000Z"),
      respondedAt: null,
      save,
    };
    mockMembershipFindOne.mockResolvedValue(membership);

    const response = await PATCH(createRequest({ status: "approved" }), {
      params: Promise.resolve({
        id: VALID_CLUB_ID,
        membershipId: VALID_MEMBERSHIP_ID,
      }),
    });
    const data = await response.json();

    expect(save).toHaveBeenCalled();
    expect(response.status).toBe(200);
    expect(data.membership.status).toBe("approved");
    expect(data.membership.respondedAt).not.toBeNull();
  });
});
