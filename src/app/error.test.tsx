import { fireEvent, render, screen } from "@testing-library/react";
import ErrorPage from "./error";

describe("app error boundary", () => {
  it("renders fallback UI and calls retry when Try again is clicked", () => {
    const retry = jest.fn();
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const err = Object.assign(new Error("boom"), { digest: "abc123" });

    render(<ErrorPage error={err} retry={retry} />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "We couldn't load this page" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Reference ID: abc123")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "Browse clubs" })).toHaveAttribute(
      "href",
      "/clubs",
    );
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/",
    );

    consoleSpy.mockRestore();
  });

  it("handles non-Error values safely without showing a reference ID", () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    render(<ErrorPage error="unexpected" retry={jest.fn()} />);

    expect(screen.queryByText(/Reference ID:/)).not.toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
