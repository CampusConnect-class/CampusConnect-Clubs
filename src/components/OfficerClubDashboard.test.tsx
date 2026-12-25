import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { OfficerClubDashboard } from "./OfficerClubDashboard";

const originalFetch = globalThis.fetch;

const clubs = [
  {
    id: "club-1",
    name: "Robotics Club",
    category: "Technology",
    status: "draft" as const,
    pendingRequestCount: 2,
  },
  {
    id: "club-2",
    name: "Art Society",
    category: "Arts & Culture",
    status: "published" as const,
    pendingRequestCount: 0,
  },
];

describe("OfficerClubDashboard", () => {
  afterEach(() => {
    if (originalFetch) {
      Object.defineProperty(globalThis, "fetch", {
        configurable: true,
        value: originalFetch,
        writable: true,
      });
    } else {
      Reflect.deleteProperty(globalThis, "fetch");
    }
  });

  it("shows each owned club, status, pending count, and edit link", () => {
    render(
      <MemoryRouter>
        <OfficerClubDashboard clubs={clubs} />
      </MemoryRouter>,
    );

    expect(screen.getByText("Robotics Club")).toBeInTheDocument();
    expect(screen.getByText("Draft")).toBeInTheDocument();
    expect(screen.getAllByText(/Pending membership requests:/)).toHaveLength(2);
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Edit Profile" })[0]).toHaveAttribute(
      "href",
      "/clubs/club-1/edit",
    );
    expect(
      screen.getAllByRole("link", { name: "Manage Members" })[0],
    ).toHaveAttribute("href", "/clubs/club-1/members");
    expect(screen.getByRole("button", { name: "Publish Club" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Archive Club" })).toBeInTheDocument();
  });

  it("updates the displayed status after publishing succeeds", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ club: { status: "published" } }),
    } as Response);
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      value: fetchMock,
      writable: true,
    });
    render(
      <MemoryRouter>
        <OfficerClubDashboard clubs={clubs} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Publish Club" }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        "Robotics Club is now published.",
      );
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/clubs/club-1/status",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ status: "published" }),
      }),
    );
    expect(screen.getAllByText("Published")).toHaveLength(2);
    expect(
      screen.queryByRole("button", { name: "Publish Club" }),
    ).not.toBeInTheDocument();
  });

  it("shows an API error and preserves the existing status", async () => {
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      value: vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: { message: "Only the owner can publish." } }),
      } as Response),
      writable: true,
    });
    render(
      <MemoryRouter>
        <OfficerClubDashboard clubs={clubs} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Publish Club" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Only the owner can publish.",
    );
    expect(screen.getByText("Draft")).toBeInTheDocument();
  });

  it("provides an empty state and create link", () => {
    render(
      <MemoryRouter>
        <OfficerClubDashboard clubs={[]} />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: "You have not created any clubs yet" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create a Club" })).toHaveAttribute(
      "href",
      "/clubs/new",
    );
  });
});
