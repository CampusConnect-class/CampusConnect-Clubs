
import { render, screen } from "@testing-library/react";
import Home from "./page";

jest.mock("../components/Navbar", () => {
  const Link = ({
    href,
    children,
  }: {
    href: string;
    children: React.ReactNode;
  }) => <a href={href}>{children}</a>;

  return {
    Navbar: () => (
      <nav>
        <Link href="/">CampusConnect</Link>
        <Link href="/login">Sign In</Link>
      </nav>
    ),
  };
});

describe("CampusConnect home page", () => {
  it("introduces CampusConnect, navigation, and published club discovery", async () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        name: "Find your people. Find your place.",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("CampusConnect")).toBeInTheDocument();

    expect(
      screen.getByText(/discover student clubs/i),
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Sign In" })).toHaveAttribute(
      "href",
      "/login",
    );

    expect(
      await screen.findByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();
  });
});
