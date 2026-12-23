import { NextResponse } from "next/server";
import type { Club } from "@/types/club";
import {
  CLUB_CAMPUSES,
  type ClubStatus,
} from "@/lib/club-constants";

export interface ClubDocumentLike {
  _id?: { toString(): string } | string;
  id?: string;
  name: string;
  description: string;
  category: string;
  department?: string | null;
  campus?: string | null;
  contactDetails?: string | null;
  membershipInfo?: string | null;
  status: ClubStatus;
  ownerId?: unknown;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface CreateClubInput {
  name: string;
  description: string;
  category: string;
  department?: string;
  campus?: string;
  contactDetails?: string;
  membershipInfo?: string;
}

export type UpdateClubInput = Partial<CreateClubInput>;

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

const REQUIRED_FIELDS = [
  { key: "name", label: "Club name" },
  { key: "description", label: "Description" },
  { key: "category", label: "Category" },
] as const;

const OPTIONAL_FIELDS = [
  { key: "department", label: "Department" },
  { key: "campus", label: "Campus" },
  { key: "contactDetails", label: "Contact details" },
  { key: "membershipInfo", label: "Membership information" },
] as const;
const ALLOWED_CAMPUSES = new Set<string>(CLUB_CAMPUSES);

export function apiError(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

/**
 * Serializes a database Club record into the public API contract shape.
 * Explicitly omits private fields such as ownerId.
 */
export function serializePublicClub(doc: ClubDocumentLike): Club {
  const id = doc.id ?? doc._id?.toString() ?? "";
  const club: Club = {
    id,
    name: doc.name,
    description: doc.description,
    category: doc.category,
    status: doc.status,
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };

  if (doc.department) {
    club.department = doc.department;
  }
  if (doc.campus) {
    club.campus = doc.campus;
  }
  if (doc.contactDetails) {
    club.contactDetails = doc.contactDetails;
  }
  if (doc.membershipInfo) {
    club.membershipInfo = doc.membershipInfo;
  }

  return club;
}

/**
 * Builds a MongoDB filter for GET /api/clubs.
 * Always restricts results to published clubs.
 */
export function buildPublicClubsFilter(
  searchParams: URLSearchParams,
): Record<string, unknown> {
  const filter: Record<string, unknown> = {
    status: "published",
  };
  const clauses: Record<string, unknown>[] = [];

  const q = searchParams.get("q")?.trim();
  if (q) {
    const pattern = new RegExp(escapeRegex(q), "i");
    clauses.push({ $or: [{ name: pattern }, { description: pattern }] });
  }

  const category = searchParams.get("category")?.trim();
  if (category) {
    filter.category = category;
  }

  const department = searchParams.get("department")?.trim();
  if (department) {
    filter.department = department;
  }

  const campus = searchParams.get("campus")?.trim();
  if (campus) {
    if (campus === "Main") {
      clauses.push({
        $or: [{ campus: "Main" }, { campus: "North" }],
      });
    } else {
      filter.campus = campus;
    }
  }

  if (clauses.length === 1) {
    Object.assign(filter, clauses[0]);
  } else if (clauses.length > 1) {
    filter.$and = clauses;
  }

  return filter;
}

/**
 * Validates request body data for POST /api/clubs.
 * Strips/ignores client-supplied ownership, status, and timestamp fields.
 */
export function validateCreateClubInput(
  raw: unknown,
): ValidationResult<CreateClubInput> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      message: "Request body must be a JSON object.",
    };
  }

  const record = raw as Record<string, unknown>;
  const errors: string[] = [];
  const data: Partial<CreateClubInput> = {};

  for (const field of REQUIRED_FIELDS) {
    const value = record[field.key];
    if (typeof value !== "string" || value.trim().length === 0) {
      errors.push(`${field.label} is required.`);
    } else {
      data[field.key] = value.trim();
    }
  }

  for (const field of OPTIONAL_FIELDS) {
    const value = record[field.key];
    if (value === undefined || value === null) {
      continue;
    }
    if (typeof value !== "string") {
      errors.push(`${field.label} must be a string.`);
      continue;
    }
    const trimmed = value.trim();
    if (trimmed.length > 0) {
      if (field.key === "campus" && !ALLOWED_CAMPUSES.has(trimmed)) {
        errors.push("Campus must be Main or Health Sciences.");
        continue;
      }
      data[field.key] = trimmed;
    }
  }

  if (errors.length > 0) {
    return {
      ok: false,
      message: errors.join(" "),
    };
  }

  return {
    ok: true,
    data: data as CreateClubInput,
  };
}

/**
 * Validates PATCH /api/clubs/[id] input.
 * Protected fields are ignored and at least one editable field is required.
 */
export function validateUpdateClubInput(
  raw: unknown,
): ValidationResult<UpdateClubInput> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      message: "Request body must be a JSON object.",
    };
  }

  const record = raw as Record<string, unknown>;
  const data: UpdateClubInput = {};

  for (const field of REQUIRED_FIELDS) {
    if (!(field.key in record)) {
      continue;
    }
    const value = record[field.key];
    if (typeof value !== "string" || value.trim().length === 0) {
      return {
        ok: false,
        message: `${field.label} must be a non-empty string.`,
      };
    }
    data[field.key] = value.trim();
  }

  for (const field of OPTIONAL_FIELDS) {
    if (!(field.key in record)) {
      continue;
    }
    const value = record[field.key];
    if (typeof value !== "string") {
      return {
        ok: false,
        message: `${field.label} must be a string.`,
      };
    }
    const trimmed = value.trim();
    if (field.key === "campus" && trimmed.length > 0 && !ALLOWED_CAMPUSES.has(trimmed)) {
      return {
        ok: false,
        message: "Campus must be Main or Health Sciences.",
      };
    }
    data[field.key] = trimmed;
  }

  if (Object.keys(data).length === 0) {
    return {
      ok: false,
      message: "Provide at least one editable club profile field.",
    };
  }

  return { ok: true, data };
}
