"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";

/** Provides NextAuth client session context to the application tree. */
export function AuthSessionProvider({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
