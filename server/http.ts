import type { Response } from "express";

export function apiError(
  res: Response,
  status: number,
  code: string,
  message: string,
): Response {
  return res.status(status).json({ error: { code, message } });
}

export function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}
