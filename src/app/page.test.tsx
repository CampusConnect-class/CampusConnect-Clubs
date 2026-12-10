import { render, screen } from "@testing-library/react";
import Home from "./page";

describe("CampusConnect home page", () => {
  it("introduces CampusConnect and its campus event purpose", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        name: "Find your next campus moment.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("CampusConnect")).toBeInTheDocument();
    expect(
      screen.getByText(/events, people, and experiences/i),
    ).toBeInTheDocument();
  });
});
