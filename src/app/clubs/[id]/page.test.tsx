import { render, screen } from "@testing-library/react";

const mockAuth = jest.fn();
const mockConnectToDatabase = jest.fn();
const mockClubLean = jest.fn();
const mockMembershipLean = jest.fn();
const mockNotFound = jest.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

jest.mock("mongoose", () => ({
  __esModule: true,
  default: {
    Types: {
      ObjectId: {
        isValid: (value: string) => /^[0-9a-fA-F]{24}$/.test(value),
      },
    },
  },
}));
jest.mock("next/server", () => ({
  connection: jest.fn().mockResolvedValue(undefined),
}));
jest.mock("next/navigation", () => ({
  notFound: () => mockNotFound(),
}));
jest.mock("../../../auth", () => ({
  auth: () => mockAuth(),
}));
jest.mock("../../../lib/database", () => ({
  connectToDatabase: () => mockConnectToDatabase(),
}));
jest.mock("../../../lib/models/club", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(() => ({ lean: mockClubLean })),
  },
}));
jest.mock("../../../lib/models/membership", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(() => ({ lean: mockMembershipLean })),
  },
}));

import ClubProfilePage from "./page";

const CLUB_ID = "507f1f77bcf86cd799439011";
const OWNER_ID = "507f1f77bcf86cd799439022";

const PUBLISHED_CLUB = {
  _id: { toString: () => CLUB_ID },
  name: "Robotics Club",
  description: "Build autonomous rovers together.",
  category: "Technology",
  department: "Engineering",
  campus: "Main",
  status: "published",
  ownerId: { toString: () => OWNER_ID },
  createdAt: new Date("2026-12-01T10:00:00.000Z"),
  updatedAt: new Date("2026-12-05T10:00:00.000Z"),
};

describe("/clubs/[id] page", () => {
  beforeEach(() => {
    mockAuth.mockReset();
    mockConnectToDatabase.mockReset().mockResolvedValue({});
    mockClubLean.mockReset().mockResolvedValue(PUBLISHED_CLUB);
    mockMembershipLean.mockReset().mockResolvedValue(null);
    mockNotFound.mockClear();
  });

  it("prompts anonymous visitors to sign in to request membership", async () => {
    mockAuth.mockResolvedValue(null);

    render(await ClubProfilePage({ params: Promise.resolve({ id: CLUB_ID }) }));

    expect(
      screen.getByRole("link", { name: "Sign in to request membership" }),
    ).toHaveAttribute("href", "/login");
    expect(mockMembershipLean).not.toHaveBeenCalled();
  });

  it("renders Request to Join for a student without an existing membership", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "student-1", role: "student" },
    });
    mockMembershipLean.mockResolvedValue(null);

    render(await ClubProfilePage({ params: Promise.resolve({ id: CLUB_ID }) }));

    expect(
      screen.getByRole("button", { name: "Request to Join" }),
    ).toBeInTheDocument();
  });

  it("loads existing membership status for a student with a pending request", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "student-1", role: "student" },
    });
    mockMembershipLean.mockResolvedValue({ status: "pending" });

    render(await ClubProfilePage({ params: Promise.resolve({ id: CLUB_ID }) }));

    expect(screen.getByText("Request Pending")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Withdraw Request" }),
    ).toBeInTheDocument();
  });

  it("shows student-only notice and officer actions for the owning club officer", async () => {
    mockAuth.mockResolvedValue({
      user: { id: OWNER_ID, role: "club_officer" },
    });

    render(await ClubProfilePage({ params: Promise.resolve({ id: CLUB_ID }) }));

    expect(
      screen.getByText("Membership requests are available for student accounts."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit Profile" })).toHaveAttribute(
      "href",
      `/clubs/${CLUB_ID}/edit`,
    );
    expect(
      screen.getByRole("link", { name: "Manage Members" }),
    ).toHaveAttribute("href", `/clubs/${CLUB_ID}/members`);
  });

  it("omits management links for a non-owning club officer", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "other-officer", role: "club_officer" },
    });

    render(await ClubProfilePage({ params: Promise.resolve({ id: CLUB_ID }) }));

    expect(
      screen.getByText("Membership requests are available for student accounts."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Edit Profile" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Manage Members" }),
    ).not.toBeInTheDocument();
  });
});
