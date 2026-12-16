import { render, screen } from "@testing-library/react";
import Home from "./page";

describe("CampusConnect home page", () => {
  it("introduces CampusConnect and its student clubs purpose", () => {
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
  });
});
