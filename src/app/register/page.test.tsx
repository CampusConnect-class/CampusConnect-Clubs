import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const mockPush = jest.fn();
const mockRefresh = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

const mockSignIn = jest.fn();
jest.mock("next-auth/react", () => ({
  signIn: (...args: unknown[]) => mockSignIn(...args),
}));

import RegisterPage from "./page";

describe("Register Page", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    mockPush.mockReset();
    mockRefresh.mockReset();
    mockSignIn.mockReset();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test("renders registration fields and sign in link", () => {
    render(<RegisterPage />);

    expect(
      screen.getByRole("heading", { name: "Create Account" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Full Name")).toBeRequired();
    expect(screen.getByLabelText("Email Address")).toBeRequired();
    expect(screen.getByLabelText("Password")).toBeRequired();
    expect(
      screen.getByRole("button", { name: "Create Account" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign In" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  test("validates short passwords before calling the API", async () => {
    render(<RegisterPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Ada Student" },
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "ada@campus.edu" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "short" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Password must be at least 8 characters.",
    );
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("registers student, signs in automatically, and redirects home", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        user: {
          id: "user-1",
          name: "Ada Student",
          email: "ada@campus.edu",
          role: "student",
        },
      }),
    });
    mockSignIn.mockResolvedValue({ ok: true, error: undefined, status: 200 });

    render(<RegisterPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "  Ada Student  " },
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "  Ada@Campus.edu " },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "securePassword123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Ada Student",
          email: "ada@campus.edu",
          password: "securePassword123",
        }),
      });
    });

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith("credentials", {
        email: "ada@campus.edu",
        password: "securePassword123",
        redirect: false,
      });
      expect(mockPush).toHaveBeenCalledWith("/");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  test("displays API error message when registration fails", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({
        error: {
          code: "EMAIL_IN_USE",
          message: "An account with this email already exists.",
        },
      }),
    });

    render(<RegisterPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Ada Student" },
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "ada@campus.edu" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "securePassword123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "An account with this email already exists.",
    );
    expect(mockSignIn).not.toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
  });
});
