import { render, screen } from "@testing-library/react";

const mockAuth = jest.fn();
jest.mock("../../auth", () => ({
  auth: () => mockAuth(),
}));
jest.mock("next/server", () => ({
  connection: jest.fn().mockResolvedValue(undefined),
}));

import { MyClubsGate } from "./page";

describe("/my-clubs page access guard", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    mockAuth.mockReset();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ memberships: [] }),
    });
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("prompts anonymous visitors to sign in", async () => {
    mockAuth.mockResolvedValue(null);

    render(await MyClubsGate());

    expect(screen.getByText("Sign in required")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign In" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("blocks club officers from student My Clubs view", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "officer-1", role: "club_officer" },
    });

    render(await MyClubsGate());

    expect(screen.getByText("Student account required")).toBeInTheDocument();
  });

  it("renders MyClubsList for authenticated students", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "student-1", role: "student" },
    });

    render(await MyClubsGate());

    expect(
      await screen.findByRole("heading", { name: "No club memberships yet" }),
    ).toBeInTheDocument();
  });
});
