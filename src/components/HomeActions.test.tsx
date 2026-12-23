import { render, screen } from "@testing-library/react";
import { SessionContext } from "next-auth/react";
import { HomeActions } from "./HomeActions";

describe("HomeActions", () => {
  it("shows sign in to anonymous visitors", () => {
    render(
      <SessionContext.Provider
        value={{ data: null, status: "unauthenticated", update: jest.fn() }}
      >
        <HomeActions />
      </SessionContext.Provider>,
    );

    expect(
      screen.getByRole("link", { name: "Student & officer sign in" }),
    ).toHaveAttribute("href", "/login");
  });

  it("replaces sign in with My Clubs for students", () => {
    render(
      <SessionContext.Provider
        value={{
          data: {
            expires: "2099-01-01T00:00:00.000Z",
            user: { id: "student-1", role: "student" },
          },
          status: "authenticated",
          update: jest.fn(),
        }}
      >
        <HomeActions />
      </SessionContext.Provider>,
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
      <SessionContext.Provider
        value={{
          data: {
            expires: "2099-01-01T00:00:00.000Z",
            user: { id: "officer-1", role: "club_officer" },
          },
          status: "authenticated",
          update: jest.fn(),
        }}
      >
        <HomeActions />
      </SessionContext.Provider>,
    );

    expect(
      screen.getByRole("link", { name: "Manage your clubs" }),
    ).toHaveAttribute("href", "/dashboard");
  });
});
