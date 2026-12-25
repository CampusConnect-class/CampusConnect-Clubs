import { Link } from "react-router-dom";
import { useOptionalAuth } from "@/context/AuthContext";

const ACTION_STYLES =
  "rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";

export function HomeActions() {
  const auth = useOptionalAuth();

  if (auth?.status === "loading") {
    return null;
  }

  const role = auth?.user?.role;
  const action =
    role === "club_officer"
      ? { to: "/dashboard", label: "Manage your clubs" }
      : role === "student"
        ? { to: "/my-clubs", label: "My clubs" }
        : { to: "/login", label: "Student & officer sign in" };

  return (
    <Link to={action.to} className={ACTION_STYLES}>
      {action.label}
    </Link>
  );
}
