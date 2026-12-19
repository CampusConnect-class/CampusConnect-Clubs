
import { auth } from "@/auth";
import type { UserRole } from "@/lib/user-constants";

export async function requireRole(allowedRoles: UserRole[]) {
  const session = await auth();

  if (!session?.user) {
    return {
      authorized: false,
      status: 401 as const,
      user: null,
    };
  }

  if (!allowedRoles.includes(session.user.role)) {
    return {
      authorized: false,
      status: 403 as const,
      user: null,
    };
  }

  return {
    authorized: true,
    status: 200 as const,
    user: session.user,
  };
}
