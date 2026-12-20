import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { validateRegistrationInput } from "@/lib/auth/registration";
import { apiError } from "@/lib/clubs";
import { connectToDatabase } from "@/lib/database";
import User from "@/lib/models/user";
import { hashPassword } from "@/lib/password";

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

/** Registers a new student account with normalized email and hashed password. */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const validation = validateRegistrationInput(body);
  if (!validation.ok) {
    return apiError(400, "VALIDATION_ERROR", validation.message);
  }

  const { name, email, password } = validation.data;

  try {
    await connectToDatabase();

    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      return apiError(
        409,
        "EMAIL_IN_USE",
        "An account with this email already exists.",
      );
    }

    const passwordHash = await hashPassword(password);
    const created = await User.create({
      name,
      email,
      passwordHash,
      role: "student",
    });

    return NextResponse.json(
      {
        user: {
          id: created._id.toString(),
          name: created.name,
          email: created.email,
          role: created.role,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return apiError(
        409,
        "EMAIL_IN_USE",
        "An account with this email already exists.",
      );
    }

    if (error instanceof mongoose.Error.ValidationError) {
      return apiError(400, "VALIDATION_ERROR", "Invalid registration data.");
    }

    return apiError(500, "INTERNAL_ERROR", "Unable to create account.");
  }
}
