import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi, type Mock } from "vitest";
import { MembershipActionControl } from "./MembershipActionControl";

describe("MembershipActionControl", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it("prompts anonymous visitors to sign in instead of submitting", () => {
    render(
      <MemoryRouter>
        <MembershipActionControl
          clubId="club-1"
          clubName="Robotics Club"
          isAuthenticated={false}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("link", { name: "Sign in to request membership" }),
    ).toHaveAttribute("href", "/login");
    expect(
      screen.queryByRole("button", { name: "Request to Join" }),
    ).not.toBeInTheDocument();
  });

  it("submits a membership request, updates state to pending, and shows success feedback", async () => {
    const onStatusChange = vi.fn();
    (globalThis.fetch as Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        membership: {
          id: "m-1",
          clubId: "club-1",
          clubName: "Robotics Club",
          status: "pending",
          requestedAt: "2026-01-01T10:00:00.000Z",
          respondedAt: null,
        },
      }),
    });

    render(
      <MembershipActionControl
        clubId="club-1"
        clubName="Robotics Club"
        onStatusChange={onStatusChange}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Why would you like to join/), {
      target: { value: "I enjoy building robots." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Request to Join" }));

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith("/api/clubs/club-1/membership", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "I enjoy building robots." }),
      });
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Membership request sent to Robotics Club.",
    );
    expect(screen.getByText("Request Pending")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Withdraw Request" }),
    ).toBeInTheDocument();
    expect(onStatusChange).toHaveBeenCalledWith(
      expect.objectContaining({ status: "pending" }),
    );
  });

  it("prevents repeated submissions while a request is in flight", async () => {
    let resolveFetch: ((value: unknown) => void) | undefined;
    (globalThis.fetch as Mock).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );

    render(<MembershipActionControl clubId="club-1" clubName="Robotics Club" />);

    const button = screen.getByRole("button", { name: "Request to Join" });
    fireEvent.click(button);

    const pendingButton = screen.getByRole("button", { name: "Updating..." });
    expect(pendingButton).toBeDisabled();
    fireEvent.click(pendingButton);

    expect(globalThis.fetch).toHaveBeenCalledTimes(1);

    resolveFetch?.({
      ok: true,
      json: async () => ({
        membership: {
          id: "m-1",
          clubId: "club-1",
          clubName: "Robotics Club",
          status: "pending",
          requestedAt: "2026-01-01T10:00:00.000Z",
          respondedAt: null,
        },
      }),
    });

    expect(await screen.findByRole("status")).toBeInTheDocument();
  });

  it("withdraws a pending request and updates feedback", async () => {
    (globalThis.fetch as Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        membership: {
          id: "m-1",
          clubId: "club-1",
          clubName: "Robotics Club",
          status: "withdrawn",
          requestedAt: "2026-01-01T10:00:00.000Z",
          respondedAt: null,
        },
      }),
    });

    render(
      <MembershipActionControl
        clubId="club-1"
        clubName="Robotics Club"
        initialStatus="pending"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Withdraw Request" }));

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith("/api/clubs/club-1/membership", {
        method: "DELETE",
      });
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Membership request for Robotics Club withdrawn.",
    );
    expect(screen.getByText("Request Withdrawn")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Request to Join" }),
    ).toBeInTheDocument();
  });

  it("allows leaving an approved membership and shows error feedback on failure", async () => {
    (globalThis.fetch as Mock).mockResolvedValue({
      ok: false,
      json: async () => ({
        error: {
          code: "CONFLICT",
          message: "Unable to leave club right now.",
        },
      }),
    });

    render(
      <MembershipActionControl
        clubId="club-1"
        clubName="Robotics Club"
        initialStatus="approved"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Leave Club" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to leave club right now.",
    );
    expect(screen.getByText("Member")).toBeInTheDocument();
  });
});
