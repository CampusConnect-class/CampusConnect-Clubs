import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { AuthContext, type AuthContextValue } from "@/context/AuthContext";
import { HomeActions } from "./HomeActions";

function createAuthValue(
  overrides: Partial<AuthContextValue> = {},
): AuthContextValue {
  return {
    user: null,
    status: "unauthenticated",
    refreshSession: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    ...overrides,
  };
}

describe("HomeActions", () => {
  it("shows sign in to anonymous visitors", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider value={createAuthValue()}>
          <HomeActions />
        </AuthContext.Provider>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("link", { name: "Student & officer sign in" }),
    ).toHaveAttribute("href", "/login");
  });

  it("replaces sign in with My Clubs for students", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={createAuthValue({
            status: "authenticated",
            user: {
              id: "student-1",
              name: "Student",
              email: "student@campus.edu",
              role: "student",
            },
          })}
        >
          <HomeActions />
        </AuthContext.Provider>
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "My clubs" })).toHaveAttribute(
      "href",
      "/my-clubs",
    );
    expect(
      screen.queryByRole("link", { name: "Student & officer sign in" }),
    ).not.toBeInTheDocument();
  });

  it("links club officers to their dashboard", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={createAuthValue({
            status: "authenticated",
            user: {
              id: "officer-1",
              name: "Officer",
              email: "officer@campus.edu",
              role: "club_officer",
            },
          })}
        >
          <HomeActions />
        </AuthContext.Provider>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("link", { name: "Manage your clubs" }),
    ).toHaveAttribute("href", "/dashboard");
  });
});
