import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi, type Mock } from "vitest";
import { OfficerMembershipManager } from "./OfficerMembershipManager";

const originalFetch = globalThis.fetch;

const request = {
  id: "membership-1",
  studentName: "Ada Student",
  requestedAt: "2026-01-01T10:00:00.000Z",
  reason: "I would like to build robots.",
};

function setFetchMock(fetchMock: Mock) {
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    value: fetchMock,
    writable: true,
  });
}

describe("OfficerMembershipManager", () => {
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

  it("reviews a request and refreshes the approved member roster", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ members: [] }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ membership: { status: "approved" } }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          members: [
            {
              id: "student-1",
              name: "Ada Student",
              joinedAt: "2026-01-02T10:00:00.000Z",
            },
          ],
        }),
      } as Response);
    setFetchMock(fetchMock);

    render(
      <OfficerMembershipManager clubId="club-1" requests={[request]} />,
    );
    expect(
      screen.getByText("I would like to build robots."),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Approve Ada Student" }),
    );

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        "Approved Ada Student's request.",
      );
    });
    expect(await screen.findByText("No pending membership requests.")).toBeInTheDocument();
    expect(await screen.findByText("Ada Student")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/clubs/club-1/membership/membership-1",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ status: "approved" }),
      }),
    );
  });

  it("keeps the request visible and displays API errors", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ members: [] }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: { message: "Only the owner can review." } }),
      } as Response);
    setFetchMock(fetchMock);

    render(
      <OfficerMembershipManager clubId="club-1" requests={[request]} />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Reject Ada Student" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Only the owner can review.",
    );
    expect(screen.getByText("Ada Student")).toBeInTheDocument();
  });

  it("shows loading and empty roster states", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ members: [] }),
    } as Response);
    setFetchMock(fetchMock);

    render(<OfficerMembershipManager clubId="club-1" requests={[]} />);

    expect(screen.getByText("Loading approved members...")).toBeInTheDocument();
    expect(await screen.findByText("No approved members yet.")).toBeInTheDocument();
    expect(screen.getByText("No pending membership requests.")).toBeInTheDocument();
  });
});
