import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi } from "vitest";
import { AuthContext, type AuthContextValue } from "@/context/AuthContext";
import { LoginForm } from "./LoginForm";

function renderLogin(loginMock: AuthContextValue["login"], initialEntry = "/login") {
  const authValue: AuthContextValue = {
    user: null,
    status: "unauthenticated",
    refreshSession: vi.fn(),
    login: loginMock,
    register: vi.fn(),
    logout: vi.fn(),
  };

  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthContext.Provider value={authValue}>
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/" element={<div>Home Destination</div>} />
          <Route path="/dashboard" element={<div>Officer Dashboard</div>} />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}

describe("LoginForm", () => {
  it("submits normalized credentials and navigates to a safe callbackUrl", async () => {
    const login = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    renderLogin(login, "/login?callbackUrl=/dashboard");

    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "  Student@Campus.edu " },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "securePassword123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByText("Officer Dashboard")).toBeInTheDocument();
    expect(login).toHaveBeenCalledWith("student@campus.edu", "securePassword123");
  });

  it("shows invalid credentials error on 401 and service error on 500", async () => {
    const login = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        error: "Invalid email or password.",
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        error: "Unable to sign in right now. Please try again.",
      });

    renderLogin(login);

    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "student@campus.edu" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrongpass" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password.",
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to sign in right now. Please try again.",
    );
  });

  it("toggles password visibility with aria-pressed", () => {
    renderLogin(vi.fn());
    const passwordInput = screen.getByLabelText("Password");
    const toggle = screen.getByRole("button", { name: "Show password" });

    expect(passwordInput).toHaveAttribute("type", "password");
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(toggle);
    expect(passwordInput).toHaveAttribute("type", "text");
    expect(
      screen.getByRole("button", { name: "Hide password" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
