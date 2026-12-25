import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { AuthContext, type AuthContextValue } from "@/context/AuthContext";
import { Navbar } from "./Navbar";

function createAuthValue(
  overrides: Partial<AuthContextValue> = {},
): AuthContextValue {
  return {
    user: null,
    status: "unauthenticated",
    refreshSession: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe("Navbar", () => {
  it("shows Sign In link when unauthenticated", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider value={createAuthValue()}>
          <Navbar />
        </AuthContext.Provider>
      </MemoryRouter>,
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
    const logout = vi.fn().mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={createAuthValue({
            status: "authenticated",
            user: {
              id: "student-1",
              name: "Ada Student",
              email: "ada@campus.edu",
              role: "student",
            },
            logout,
          })}
        >
          <Navbar />
        </AuthContext.Provider>
      </MemoryRouter>,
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
      expect(logout).toHaveBeenCalledTimes(1);
    });
  });

  it("shows Create Club link for an authenticated club officer", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={createAuthValue({
            status: "authenticated",
            user: {
              id: "officer-1",
              name: "Officer User",
              email: "officer@campus.edu",
              role: "club_officer",
            },
          })}
        >
          <Navbar />
        </AuthContext.Provider>
      </MemoryRouter>,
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
