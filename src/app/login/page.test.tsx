import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const mockPush = jest.fn();
const mockRefresh = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
  useSearchParams: () => mockSearchParams,
}));

const mockSignIn = jest.fn();
jest.mock("next-auth/react", () => ({
  signIn: (...args: unknown[]) => mockSignIn(...args),
}));

import LoginPage from "./page";

describe("Login Page", () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockRefresh.mockReset();
    mockSignIn.mockReset();
    mockSearchParams = new URLSearchParams();
  });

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

  test("submits normalized credentials and redirects to home on success", async () => {
    mockSignIn.mockResolvedValue({ ok: true, error: undefined, status: 200 });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "  Student@Campus.Edu " },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "secret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith("credentials", {
        email: "student@campus.edu",
        password: "secret123",
        redirect: false,
      });
    });

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  test("redirects to a safe relative callbackUrl after sign in", async () => {
    mockSearchParams = new URLSearchParams("callbackUrl=/clubs/new");
    mockSignIn.mockResolvedValue({ ok: true, error: undefined, status: 200 });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "officer@campus.edu" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "officerpass" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/clubs/new");
    });
  });

  test("ignores external callbackUrl values to prevent open redirects", async () => {
    mockSearchParams = new URLSearchParams("callbackUrl=https://evil.example");
    mockSignIn.mockResolvedValue({ ok: true, error: undefined, status: 200 });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "student@campus.edu" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "secret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/");
    });
  });

  test("shows an error alert when credentials are invalid", async () => {
    mockSignIn.mockResolvedValue({
      ok: false,
      error: "CredentialsSignin",
      status: 401,
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "student@campus.edu" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrongpass" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password."
    );
    expect(mockPush).not.toHaveBeenCalled();
  });

  test("disables the submit button while signing in", async () => {
    let resolveSignIn: ((value: unknown) => void) | undefined;
    mockSignIn.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSignIn = resolve;
        })
    );

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "student@campus.edu" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "secret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    const pendingButton = screen.getByRole("button", {
      name: "Signing In...",
    });
    expect(pendingButton).toBeDisabled();

    resolveSignIn?.({ ok: true, error: undefined, status: 200 });
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/");
    });
  });
});
