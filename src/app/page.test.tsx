import { render, screen } from "@testing-library/react";
import Home from "./page";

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
      screen.getByRole("heading", { name: "Explore student clubs" }),
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();
  });
});
