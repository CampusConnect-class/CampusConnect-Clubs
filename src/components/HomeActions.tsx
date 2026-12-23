"use client";

import { useContext } from "react";
import Link from "next/link";
import { SessionContext } from "next-auth/react";

const ACTION_STYLES =
  "rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";

export function HomeActions() {
  const sessionContext = useContext(SessionContext);
  const session = sessionContext?.data;

  if (sessionContext?.status === "loading") {
    return null;
  }

  const role = session?.user?.role;
  const action =
    role === "club_officer"
      ? { href: "/dashboard", label: "Manage your clubs" }
      : role === "student"
        ? { href: "/my-clubs", label: "My clubs" }
        : { href: "/login", label: "Student & officer sign in" };

  return (
    <Link href={action.href} className={ACTION_STYLES}>
      {action.label}
    </Link>
  );
}
