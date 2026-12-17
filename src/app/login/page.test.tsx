
import { render, screen } from "@testing-library/react";
import LoginPage from "./page";

describe("Login Page", () => {
  test("displays the login heading", () => {
    render(<LoginPage />);

    expect(
      screen.getByRole("heading", { name: "Welcome Back" })
    ).toBeInTheDocument();
  });

  test("displays email and password fields", () => {
    render(<LoginPage />);

    expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  test("requires email and password", () => {
    render(<LoginPage />);

    expect(screen.getByLabelText("Email Address")).toBeRequired();
    expect(screen.getByLabelText("Password")).toBeRequired();
  });

  test("displays the sign in button", () => {
    render(<LoginPage />);

    expect(
      screen.getByRole("button", { name: "Sign In" })
    ).toBeInTheDocument();
  });

  test("displays account navigation links", () => {
    render(<LoginPage />);

    expect(
      screen.getByRole("link", { name: "Forgot password?" })
    ).toHaveAttribute("href", "/forgot-password");

    expect(
      screen.getByRole("link", { name: "Create Account" })
    ).toHaveAttribute("href", "/register");
  });
});
