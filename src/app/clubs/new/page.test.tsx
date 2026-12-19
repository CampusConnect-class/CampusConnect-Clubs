import { render, screen } from "@testing-library/react";

const mockAuth = jest.fn();
jest.mock("../../../auth", () => ({
  auth: () => mockAuth(),
}));
jest.mock("next/server", () => ({
  connection: jest.fn().mockResolvedValue(undefined),
}));

import { NewClubGate } from "./page";

describe("/clubs/new page access guard", () => {
  beforeEach(() => {
    mockAuth.mockReset();
  });

  it("prompts anonymous visitors to sign in and hides the form", async () => {
    mockAuth.mockResolvedValue(null);

    render(await NewClubGate());

    expect(screen.getByText("Sign in required")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Create Draft Club" }),
    ).not.toBeInTheDocument();
  });

  it("blocks students from viewing the club creation form", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "student-1", role: "student" },
    });

    render(await NewClubGate());

    expect(
      screen.getByText("Club officer access required"),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Create Draft Club" }),
    ).not.toBeInTheDocument();
  });

  it("renders the creation form for club officers", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "officer-1", role: "club_officer" },
    });

    render(await NewClubGate());

    expect(
      screen.getByRole("button", { name: "Create Draft Club" }),
    ).toBeInTheDocument();
  });
});
