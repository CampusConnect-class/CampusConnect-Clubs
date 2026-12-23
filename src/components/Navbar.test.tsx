import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SessionContext, signOut } from "next-auth/react";
import { Navbar } from "./Navbar";

jest.mock("next-auth/react", () => {
  const actual = jest.requireActual("next-auth/react");
  return {
    ...actual,
    signOut: jest.fn(),
  };
});

const mockSignOut = signOut as jest.MockedFunction<typeof signOut>;

describe("Navbar", () => {
  beforeEach(() => {
    mockSignOut.mockReset();
  });

  it("shows Sign In link when unauthenticated", () => {
    render(
      <SessionContext.Provider
        value={{
          data: null,
          status: "unauthenticated",
          update: jest.fn(),
        }}
      >
        <Navbar />
      </SessionContext.Provider>,
    );

    expect(screen.getByRole("link", { name: "Sign In" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(
      screen.queryByRole("button", { name: "Sign Out" }),
    ).not.toBeInTheDocument();
  });

  it("shows user label and Sign Out button for an authenticated student", async () => {
    mockSignOut.mockResolvedValue({ url: "/" });

    render(
      <SessionContext.Provider
        value={{
          data: {
            expires: "2099-01-01T00:00:00.000Z",
            user: {
              id: "student-1",
              name: "Ada Student",
              email: "ada@campus.edu",
              role: "student",
            },
          },
          status: "authenticated",
          update: jest.fn(),
        }}
      >
        <Navbar />
      </SessionContext.Provider>,
    );

    expect(screen.getByText("Ada Student")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Create Club" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "My Clubs" })).toHaveAttribute(
      "href",
      "/my-clubs",
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign Out" }));

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalledWith({ redirectTo: "/" });
    });
  });

  it("shows Create Club link for an authenticated club officer", () => {
    render(
      <SessionContext.Provider
        value={{
          data: {
            expires: "2099-01-01T00:00:00.000Z",
            user: {
              id: "officer-1",
              name: "Officer User",
              email: "officer@campus.edu",
              role: "club_officer",
            },
          },
          status: "authenticated",
          update: jest.fn(),
        }}
      >
        <Navbar />
      </SessionContext.Provider>,
    );

    expect(screen.getByRole("link", { name: "Create Club" })).toHaveAttribute(
      "href",
      "/clubs/new",
    );
    expect(
      screen.getByRole("link", { name: "Club Dashboard" }),
    ).toHaveAttribute("href", "/dashboard");
    expect(
      screen.getByRole("button", { name: "Sign Out" }),
    ).toBeInTheDocument();
  });
});
