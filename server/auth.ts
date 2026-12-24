import type { CookieOptions, NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { USER_ROLES, type UserRole } from "@/lib/user-constants";
import type { AuthUser } from "@/types/auth";
import { apiError } from "./http";

export const AUTH_COOKIE_NAME = "cc_session";
const TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

interface SessionJwtPayload extends jwt.JwtPayload {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET is required in production. Set it in your environment before starting the server.",
    );
  }

  return "campusconnect-dev-only-insecure-secret-change-me";
}

function isUserRole(role: unknown): role is UserRole {
  return (
    typeof role === "string" &&
    (USER_ROLES as readonly string[]).includes(role)
  );
}

export function signSessionToken(user: AuthUser): string {
  return jwt.sign(
    {
      name: user.name,
      email: user.email,
      role: user.role,
    },
    getAuthSecret(),
    {
      subject: user.id,
      expiresIn: "7d",
    },
  );
}

export function verifySessionToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, getAuthSecret());
    if (!decoded || typeof decoded === "string") {
      return null;
    }

    const payload = decoded as Partial<SessionJwtPayload>;
    if (
      typeof payload.sub !== "string" ||
      !payload.sub.trim() ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      !isUserRole(payload.role)
    ) {
      return null;
    }

    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export function getAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TOKEN_MAX_AGE_MS,
  };
}

export function setSessionCookie(res: Response, user: AuthUser): void {
  const token = signSessionToken(user);
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export function getSessionUser(req: Request): AuthUser | null {
  const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
  const token = cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    return null;
  }

  return verifySessionToken(token);
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const user = getSessionUser(req);
  if (!user) {
    apiError(res, 401, "UNAUTHORIZED", "Authentication required.");
    return;
  }

  req.user = user;
  next();
}

export function requireRole(
  allowedRoles: readonly UserRole[],
  forbiddenMessage: string,
) {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): void => {
    const user = getSessionUser(req);
    if (!user) {
      apiError(res, 401, "UNAUTHORIZED", "Authentication required.");
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      apiError(res, 403, "FORBIDDEN", forbiddenMessage);
      return;
    }

    req.user = user;
    next();
  };
}
