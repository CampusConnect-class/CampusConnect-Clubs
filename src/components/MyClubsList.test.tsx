import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MyClubsList } from "./MyClubsList";

describe("MyClubsList", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("shows loading state and renders memberships from /api/my-clubs", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        memberships: [
          {
            id: "m-1",
            clubId: "club-1",
            clubName: "Robotics Club",
            status: "pending",
            requestedAt: "2026-01-01T10:00:00.000Z",
            respondedAt: null,
          },
          {
            id: "m-2",
            clubId: "club-2",
            clubName: "Debate Society",
            status: "approved",
            requestedAt: "2026-01-02T10:00:00.000Z",
            respondedAt: "2026-01-03T12:00:00.000Z",
          },
        ],
      }),
    });

    render(<MyClubsList />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading your clubs and membership requests...",
    );

    expect(await screen.findByText("Robotics Club")).toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
    expect(screen.getByText("Debate Society")).toBeInTheDocument();
    expect(screen.getByText("Approved")).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith("/api/my-clubs");
  });

  it("renders empty state when student has no memberships", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ memberships: [] }),
    });

    render(<MyClubsList />);

    expect(
      await screen.findByRole("heading", { name: "No club memberships yet" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Browse Clubs" }),
    ).toHaveAttribute("href", "/#clubs");
  });

  it("renders error state and retries when Try Again is clicked", async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          error: { code: "INTERNAL_ERROR", message: "Service unavailable." },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ memberships: [] }),
      });

    render(<MyClubsList />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Service unavailable.",
    );

    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
    expect(
      await screen.findByRole("heading", { name: "No club memberships yet" }),
    ).toBeInTheDocument();
  });
});
