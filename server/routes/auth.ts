import { Router } from "express";
import mongoose from "mongoose";
import { authorizeCredentials } from "@/lib/auth/authorize-credentials";
import { validateRegistrationInput } from "@/lib/auth/registration";
import { connectToDatabase } from "@/lib/database";
import User from "@/lib/models/user";
import { hashPassword } from "@/lib/password";
import {
  clearSessionCookie,
  getSessionUser,
  setSessionCookie,
} from "../auth";
import { apiError, isDuplicateKeyError } from "../http";

const router = Router();

router.get("/me", (req, res) => {
  const user = getSessionUser(req);
  res.status(200).json({ user });
});

router.post("/login", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    apiError(res, 400, "INVALID_JSON", "Request body must be a JSON object.");
    return;
  }

  try {
    const user = await authorizeCredentials(body as Record<string, unknown>);
    if (!user) {
      apiError(res, 401, "INVALID_CREDENTIALS", "Invalid email or password.");
      return;
    }

    setSessionCookie(res, user);
    res.status(200).json({ user });
  } catch {
    apiError(
      res,
      500,
      "INTERNAL_ERROR",
      "Unable to sign in right now. Please try again.",
    );
  }
});

router.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  res.status(200).json({ ok: true });
});

router.post("/register", async (req, res) => {
  const validation = validateRegistrationInput(req.body);
  if (!validation.ok) {
    apiError(res, 400, "VALIDATION_ERROR", validation.message);
    return;
  }

  const { name, email, password } = validation.data;

  try {
    await connectToDatabase();

    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      apiError(
        res,
        409,
        "EMAIL_IN_USE",
        "An account with this email already exists.",
      );
      return;
    }

    const passwordHash = await hashPassword(password);
    const created = await User.create({
      name,
      email,
      passwordHash,
      role: "student",
    });

    const user = {
      id: created._id.toString(),
      name: created.name,
      email: created.email,
      role: created.role,
    };

    setSessionCookie(res, user);
    res.status(201).json({ user });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      apiError(
        res,
        409,
        "EMAIL_IN_USE",
        "An account with this email already exists.",
      );
      return;
    }

    if (error instanceof mongoose.Error.ValidationError) {
      apiError(res, 400, "VALIDATION_ERROR", "Invalid registration data.");
      return;
    }

    apiError(res, 500, "INTERNAL_ERROR", "Unable to create account.");
  }
});

export default router;
