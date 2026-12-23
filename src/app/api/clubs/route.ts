import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/database";
import {
  apiError,
  buildPublicClubsFilter,
  serializePublicClub,
  validateCreateClubInput,
  type ClubDocumentLike,
} from "@/lib/clubs";
import Club from "@/lib/models/club";

const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 100;

function getPositiveInteger(
  params: URLSearchParams,
  key: string,
  fallback: number,
  max = Number.MAX_SAFE_INTEGER,
): number | null {
  const value = params.get(key);
  if (value === null) return fallback;
  if (!/^\d+$/.test(value)) return null;

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 && parsed <= max
    ? parsed
    : null;
}

export async function GET(request: NextRequest) {
  const page = getPositiveInteger(request.nextUrl.searchParams, "page", 1);
  const pageSize = getPositiveInteger(
    request.nextUrl.searchParams,
    "pageSize",
    DEFAULT_PAGE_SIZE,
    MAX_PAGE_SIZE,
  );
  const skip = page === null || pageSize === null ? null : (page - 1) * pageSize;
  if (
    page === null ||
    pageSize === null ||
    skip === null ||
    !Number.isSafeInteger(skip)
  ) {
    return apiError(
      400,
      "INVALID_PAGINATION",
      "Page and pageSize must be positive integers, and pageSize cannot exceed 100.",
    );
  }

  try {
    await connectToDatabase();
    const filter = buildPublicClubsFilter(request.nextUrl.searchParams);
    const [docs, total] = await Promise.all([
      Club.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Club.countDocuments(filter),
    ]) as [ClubDocumentLike[], number];

    return NextResponse.json(
      {
        clubs: docs.map(serializePublicClub),
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      },
      { status: 200 },
    );
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to load clubs.");
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return apiError(401, "UNAUTHORIZED", "Authentication required.");
  }

  if (session.user.role !== "club_officer") {
    return apiError(
      403,
      "FORBIDDEN",
      "Only club officers can create clubs.",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const validation = validateCreateClubInput(body);
  if (!validation.ok) {
    return apiError(400, "VALIDATION_ERROR", validation.message);
  }

  try {
    await connectToDatabase();
    const created = (await Club.create({
      ...validation.data,
      status: "draft",
      ownerId: session.user.id,
    })) as unknown as ClubDocumentLike;

    return NextResponse.json(
      { club: serializePublicClub(created) },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return apiError(400, "VALIDATION_ERROR", "Invalid club profile data.");
    }
    return apiError(500, "INTERNAL_ERROR", "Unable to create club.");
  }
}
