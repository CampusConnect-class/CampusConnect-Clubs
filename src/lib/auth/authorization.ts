import type { Session } from "next-auth";
import { auth } from "../../auth";
import { USER_ROLES, type UserRole } from "../user-constants";

export type AuthenticatedUser = Session["user"];

export type AuthorizationResult =
  | {
      authorized: true;
      status: 200;
      user: AuthenticatedUser;
    }
  | {
      authorized: false;
      status: 401 | 403;
      user: null;
    };

export function isUserRole(role: unknown): role is UserRole {
  return (
    typeof role === "string" &&
    (USER_ROLES as readonly string[]).includes(role)
  );
}

export async function requireUser(): Promise<AuthorizationResult> {
  const session = await auth();

  if (typeof session?.user?.id !== "string" || !session.user.id.trim()) {
    return {
      authorized: false,
      status: 401,
      user: null,
    };
  }

  return {
    authorized: true,
    status: 200,
    user: session.user,
  };
}

export async function requireRole(
  allowedRoles: readonly UserRole[],
): Promise<AuthorizationResult> {
  const authResult = await requireUser();

  if (!authResult.authorized) {
    return authResult;
  }

  if (
    !isUserRole(authResult.user.role) ||
    !allowedRoles.includes(authResult.user.role)
  ) {
    return {
      authorized: false,
      status: 403,
      user: null,
    };
  }

  return authResult;
}
