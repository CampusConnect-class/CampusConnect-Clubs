import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AuthUser } from "@/types/auth";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthActionResult {
  ok: boolean;
  status: number;
  error?: string;
}

export interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  refreshSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthActionResult>;
  register: (input: {
    name: string;
    email: string;
    password: string;
  }) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const refreshSession = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
      });
      if (!response.ok) {
        setUser(null);
        setStatus("unauthenticated");
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        user?: AuthUser | null;
      } | null;

      if (payload?.user) {
        setUser(payload.user);
        setStatus("authenticated");
      } else {
        setUser(null);
        setStatus("unauthenticated");
      }
    } catch {
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (!response.ok) {
          if (!cancelled) {
            setUser(null);
            setStatus("unauthenticated");
          }
          return;
        }

        const payload = (await response.json().catch(() => null)) as {
          user?: AuthUser | null;
        } | null;

        if (!cancelled) {
          if (payload?.user) {
            setUser(payload.user);
            setStatus("authenticated");
          } else {
            setUser(null);
            setStatus("unauthenticated");
          }
        }
      } catch {
        if (!cancelled) {
          setUser(null);
          setStatus("unauthenticated");
        }
      }
    }

    void loadSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      try {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email, password }),
        });

        const payload = (await response.json().catch(() => null)) as {
          user?: AuthUser;
          error?: { message?: string };
        } | null;

        if (!response.ok || !payload?.user) {
          return {
            ok: false,
            status: response.status,
            error:
              response.status === 401
                ? "Invalid email or password."
                : payload?.error?.message ??
                  "Unable to sign in right now. Please try again.",
          };
        }

        setUser(payload.user);
        setStatus("authenticated");
        return { ok: true, status: response.status };
      } catch {
        return {
          ok: false,
          status: 0,
          error: "Unable to sign in right now. Please try again.",
        };
      }
    },
    [],
  );

  const register = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
    }): Promise<AuthActionResult> => {
      try {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(input),
        });

        const payload = (await response.json().catch(() => null)) as {
          user?: AuthUser;
          error?: { message?: string };
        } | null;

        if (!response.ok || !payload?.user) {
          return {
            ok: false,
            status: response.status,
            error:
              payload?.error?.message ?? "Unable to create account right now.",
          };
        }

        setUser(payload.user);
        setStatus("authenticated");
        return { ok: true, status: response.status };
      } catch {
        return {
          ok: false,
          status: 0,
          error: "Unable to create account right now. Please try again.",
        };
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } finally {
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      refreshSession,
      login,
      register,
      logout,
    }),
    [user, status, refreshSession, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }
  return context;
}

export function useOptionalAuth(): AuthContextValue | null {
  return useContext(AuthContext);
}
