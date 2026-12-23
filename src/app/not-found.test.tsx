import { render, screen } from "@testing-library/react";
import NotFound from "./not-found";

describe("app not-found page", () => {
  it("renders 404 message with links to clubs and home", () => {
    render(<NotFound />);

    expect(
      screen.getByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse clubs" })).toHaveAttribute(
      "href",
      "/clubs",
    );
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
