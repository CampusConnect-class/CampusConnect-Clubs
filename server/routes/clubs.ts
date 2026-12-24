import { Router } from "express";
import mongoose from "mongoose";
import {
  CLUB_CAMPUSES,
  CLUB_CATEGORIES,
  type ClubStatus,
} from "@/lib/club-constants";
import {
  buildPublicClubsFilter,
  serializePublicClub,
  validateCreateClubInput,
  validateUpdateClubInput,
  type ClubDocumentLike,
} from "@/lib/clubs";
import { connectToDatabase } from "@/lib/database";
import {
  canRequestMembership,
  canReviewMembership,
  getWithdrawOrLeaveTarget,
  serializeMembership,
  validateMembershipRequest,
  validateReviewStatus,
} from "@/lib/membership-contract";
import Club from "@/lib/models/club";
import MembershipModel from "@/lib/models/membership";
import type { ClubMember, MembershipStatus } from "@/types/membership";
import {
  getSessionUser,
  requireRole,
  type AuthenticatedRequest,
} from "../auth";
import { apiError, isDuplicateKeyError } from "../http";

const router = Router();

const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 100;

type StatusUpdate = "published" | "archived";

function isStatusUpdate(value: unknown): value is StatusUpdate {
  return value === "published" || value === "archived";
}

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

function toUrlSearchParams(query: Record<string, unknown>): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") {
      params.set(key, value);
    } else if (Array.isArray(value) && typeof value[0] === "string") {
      params.set(key, value[0]);
    }
  }
  return params;
}

router.get("/options", async (_req, res) => {
  try {
    await connectToDatabase();
    const publishedFilter = { status: "published" };
    const [categories, departments, campuses] = await Promise.all([
      Club.distinct("category", publishedFilter),
      Club.distinct("department", publishedFilter),
      Club.distinct("campus", publishedFilter),
    ]);

    const allowedCampuses = new Set<string>(CLUB_CAMPUSES);
    const campusOptions = new Set<string>(CLUB_CAMPUSES);
    for (const campus of campuses) {
      if (campus === "North") {
        campusOptions.add("Main");
      } else if (allowedCampuses.has(campus)) {
        campusOptions.add(campus);
      }
    }

    res.status(200).json({
      options: {
        categories: [
          ...new Set([...CLUB_CATEGORIES, ...categories.filter(Boolean)]),
        ].sort((a, b) => a.localeCompare(b)),
        departments: [...new Set(departments.filter(Boolean))].sort((a, b) =>
          a.localeCompare(b),
        ),
        campuses: [...campusOptions].sort((a, b) => a.localeCompare(b)),
      },
    });
  } catch {
    apiError(res, 500, "INTERNAL_ERROR", "Unable to load club filter options.");
  }
});

router.get("/", async (req, res) => {
  const searchParams = toUrlSearchParams(req.query as Record<string, unknown>);
  const page = getPositiveInteger(searchParams, "page", 1);
  const pageSize = getPositiveInteger(
    searchParams,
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
    apiError(
      res,
      400,
      "INVALID_PAGINATION",
      "Page and pageSize must be positive integers, and pageSize cannot exceed 100.",
    );
    return;
  }

  try {
    await connectToDatabase();
    const filter = buildPublicClubsFilter(searchParams);
    const [docs, total] = (await Promise.all([
      Club.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Club.countDocuments(filter),
    ])) as [ClubDocumentLike[], number];

    res.status(200).json({
      clubs: docs.map(serializePublicClub),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch {
    apiError(res, 500, "INTERNAL_ERROR", "Unable to load clubs.");
  }
});

router.post(
  "/",
  requireRole(["club_officer"], "Only club officers can create clubs."),
  async (req: AuthenticatedRequest, res) => {
    const validation = validateCreateClubInput(req.body);
    if (!validation.ok) {
      apiError(res, 400, "VALIDATION_ERROR", validation.message);
      return;
    }

    try {
      await connectToDatabase();
      const created = (await Club.create({
        ...validation.data,
        status: "draft",
        ownerId: req.user!.id,
      })) as unknown as ClubDocumentLike;

      res.status(201).json({ club: serializePublicClub(created) });
    } catch (error) {
      if (error instanceof mongoose.Error.ValidationError) {
        apiError(res, 400, "VALIDATION_ERROR", "Invalid club profile data.");
        return;
      }
      apiError(res, 500, "INTERNAL_ERROR", "Unable to create club.");
    }
  },
);

router.get("/:id", async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    apiError(res, 404, "NOT_FOUND", "Club not found.");
    return;
  }

  try {
    await connectToDatabase();
    const doc = (await Club.findOne({
      _id: id,
      status: "published",
    }).lean()) as unknown as ClubDocumentLike | null;

    if (!doc) {
      apiError(res, 404, "NOT_FOUND", "Club not found.");
      return;
    }

    const user = getSessionUser(req);
    const ownerId =
      typeof doc.ownerId === "string"
        ? doc.ownerId
        : doc.ownerId && typeof doc.ownerId === "object" && "toString" in doc.ownerId
          ? String(doc.ownerId)
          : "";
    const isOwner = Boolean(
      user && user.role === "club_officer" && ownerId === user.id,
    );

    let membershipStatus: MembershipStatus | null = null;
    if (user && user.role === "student") {
      const membership = (await MembershipModel.findOne({
        userId: user.id,
        clubId: id,
      }).lean()) as { status?: MembershipStatus } | null;
      membershipStatus = membership?.status ?? null;
    }

    res.status(200).json({
      club: serializePublicClub(doc),
      viewer: {
        isOwner,
        membershipStatus,
      },
    });
  } catch {
    apiError(res, 500, "INTERNAL_ERROR", "Unable to load club.");
  }
});

router.patch(
  "/:id",
  requireRole(["club_officer"], "Only club officers can edit clubs."),
  async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      apiError(res, 404, "NOT_FOUND", "Club not found.");
      return;
    }

    const validation = validateUpdateClubInput(req.body);
    if (!validation.ok) {
      apiError(res, 400, "VALIDATION_ERROR", validation.message);
      return;
    }

    try {
      await connectToDatabase();
      const doc = (await Club.findOne({ _id: id }).lean()) as
        | ClubDocumentLike
        | null;

      if (!doc) {
        apiError(res, 404, "NOT_FOUND", "Club not found.");
        return;
      }

      const ownerId =
        typeof doc.ownerId === "string"
          ? doc.ownerId
          : doc.ownerId &&
              typeof doc.ownerId === "object" &&
              "toString" in doc.ownerId
            ? String(doc.ownerId)
            : "";

      if (ownerId !== req.user!.id) {
        apiError(
          res,
          403,
          "FORBIDDEN",
          "Only the owning club officer can edit this club.",
        );
        return;
      }

      const updated = (await Club.findOneAndUpdate(
        { _id: id, ownerId: req.user!.id },
        { $set: validation.data },
        { new: true, runValidators: true },
      ).lean()) as unknown as ClubDocumentLike | null;

      if (!updated) {
        apiError(res, 404, "NOT_FOUND", "Club not found.");
        return;
      }

      res.status(200).json({ club: serializePublicClub(updated) });
    } catch (error) {
      if (error instanceof mongoose.Error.ValidationError) {
        apiError(res, 400, "VALIDATION_ERROR", "Invalid club profile data.");
        return;
      }
      apiError(res, 500, "INTERNAL_ERROR", "Unable to update club.");
    }
  },
);

router.patch(
  "/:id/status",
  requireRole(["club_officer"], "Only club officers can change club status."),
  async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      apiError(res, 404, "NOT_FOUND", "Club not found.");
      return;
    }

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      apiError(
        res,
        400,
        "VALIDATION_ERROR",
        "Request body must be a JSON object.",
      );
      return;
    }

    const targetStatus = (req.body as { status?: unknown }).status;
    if (!isStatusUpdate(targetStatus)) {
      apiError(
        res,
        400,
        "VALIDATION_ERROR",
        'Status must be either "published" or "archived".',
      );
      return;
    }

    try {
      await connectToDatabase();
      const club = (await Club.findById(id).lean()) as
        | (ClubDocumentLike & { ownerId?: unknown })
        | null;

      if (!club) {
        apiError(res, 404, "NOT_FOUND", "Club not found.");
        return;
      }

      const ownerId =
        typeof club.ownerId === "string"
          ? club.ownerId
          : club.ownerId
            ? String(club.ownerId)
            : "";

      if (ownerId !== req.user!.id) {
        apiError(
          res,
          403,
          "FORBIDDEN",
          "Only the owning club officer can change this club's status.",
        );
        return;
      }

      const currentStatus: ClubStatus =
        targetStatus === "published" ? "draft" : "published";
      if (club.status !== currentStatus) {
        apiError(
          res,
          409,
          "CONFLICT",
          `A club can only be ${targetStatus} from the ${currentStatus} state.`,
        );
        return;
      }

      const updated = (await Club.findOneAndUpdate(
        { _id: id, ownerId: req.user!.id, status: currentStatus },
        { $set: { status: targetStatus } },
        { new: true, runValidators: true },
      ).lean()) as unknown as ClubDocumentLike | null;

      if (!updated) {
        apiError(
          res,
          409,
          "CONFLICT",
          "The club status changed before this update could be applied.",
        );
        return;
      }

      res.status(200).json({ club: serializePublicClub(updated) });
    } catch {
      apiError(res, 500, "INTERNAL_ERROR", "Unable to update club status.");
    }
  },
);

router.get(
  "/:id/members",
  requireRole(["club_officer"], "Only club officers can view club members."),
  async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      apiError(res, 404, "NOT_FOUND", "Club not found.");
      return;
    }

    try {
      await connectToDatabase();
      const club = (await Club.findById(id).lean()) as {
        ownerId: { toString(): string };
      } | null;

      if (!club) {
        apiError(res, 404, "NOT_FOUND", "Club not found.");
        return;
      }

      if (club.ownerId.toString() !== req.user!.id) {
        apiError(
          res,
          403,
          "FORBIDDEN",
          "You can only view members for clubs you own.",
        );
        return;
      }

      const docs = (await MembershipModel.find({
        clubId: id,
        status: "approved",
      })
        .populate("userId", "name")
        .sort({ respondedAt: -1 })
        .lean()) as unknown as Array<{
        userId: { _id: { toString(): string }; name?: string } | null;
        respondedAt?: Date | string | null;
        requestedAt: Date | string;
      }>;

      const members: ClubMember[] = docs
        .filter((doc) => doc.userId !== null)
        .map((doc) => {
          const joinedSource = doc.respondedAt ?? doc.requestedAt;
          return {
            id: doc.userId!._id.toString(),
            name: doc.userId!.name ?? "",
            joinedAt:
              joinedSource instanceof Date
                ? joinedSource.toISOString()
                : new Date(joinedSource).toISOString(),
          };
        });

      res.status(200).json({ members });
    } catch {
      apiError(res, 500, "INTERNAL_ERROR", "Unable to load club members.");
    }
  },
);

router.post(
  "/:id/membership",
  requireRole(["student"], "Only students can request membership."),
  async (req: AuthenticatedRequest, res) => {
    const rawBody = req.body ?? {};
    const validation = validateMembershipRequest(rawBody);
    if (!validation.ok) {
      apiError(res, 400, "VALIDATION_ERROR", validation.message);
      return;
    }

    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      apiError(res, 404, "NOT_FOUND", "Club not found.");
      return;
    }

    const { reason } = validation.data;

    try {
      await connectToDatabase();
      const club = (await Club.findOne({ _id: id, status: "published" }).lean()) as {
        _id: { toString(): string };
        name: string;
      } | null;

      if (!club) {
        apiError(res, 404, "NOT_FOUND", "Published club not found.");
        return;
      }

      const existing = await MembershipModel.findOne({
        userId: req.user!.id,
        clubId: id,
      });

      if (existing) {
        if (!canRequestMembership(existing.status)) {
          apiError(
            res,
            409,
            "CONFLICT",
            "You already have an active or pending membership for this club.",
          );
          return;
        }

        existing.status = "pending";
        existing.reason = reason;
        existing.requestedAt = new Date();
        existing.respondedAt = null;
        await existing.save();

        res.status(201).json({
          membership: serializeMembership(existing, club.name),
        });
        return;
      }

      const created = await MembershipModel.create({
        userId: req.user!.id,
        clubId: id,
        status: "pending",
        reason,
        requestedAt: new Date(),
        respondedAt: null,
      });

      res.status(201).json({
        membership: serializeMembership(created, club.name),
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        apiError(
          res,
          409,
          "CONFLICT",
          "You already have a membership record for this club.",
        );
        return;
      }
      apiError(
        res,
        500,
        "INTERNAL_ERROR",
        "Unable to submit membership request.",
      );
    }
  },
);

router.delete(
  "/:id/membership",
  requireRole(["student"], "Only students can update their membership."),
  async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      apiError(res, 404, "NOT_FOUND", "Membership not found.");
      return;
    }

    try {
      await connectToDatabase();
      const existing = await MembershipModel.findOne({
        userId: req.user!.id,
        clubId: id,
      });

      if (!existing) {
        apiError(res, 404, "NOT_FOUND", "Membership not found.");
        return;
      }

      const nextStatus = getWithdrawOrLeaveTarget(existing.status);
      if (!nextStatus) {
        apiError(
          res,
          409,
          "CONFLICT",
          "Only pending requests or approved memberships can be withdrawn or left.",
        );
        return;
      }

      const club = (await Club.findById(id).lean()) as { name?: string } | null;
      existing.status = nextStatus;
      existing.respondedAt = new Date();
      await existing.save();

      res.status(200).json({
        membership: serializeMembership(existing, club?.name ?? ""),
      });
    } catch {
      apiError(res, 500, "INTERNAL_ERROR", "Unable to update membership.");
    }
  },
);

router.patch(
  "/:id/membership/:membershipId",
  requireRole(
    ["club_officer"],
    "Only club officers can review membership requests.",
  ),
  async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    const membershipId = String(req.params.membershipId);
    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(membershipId)
    ) {
      apiError(res, 404, "NOT_FOUND", "Membership request not found.");
      return;
    }

    const validation = validateReviewStatus(req.body);
    if (!validation.ok) {
      apiError(res, 400, "VALIDATION_ERROR", validation.message);
      return;
    }

    try {
      await connectToDatabase();
      const club = (await Club.findById(id).lean()) as {
        _id: { toString(): string };
        name: string;
        ownerId: { toString(): string };
      } | null;

      if (!club) {
        apiError(res, 404, "NOT_FOUND", "Club not found.");
        return;
      }

      if (club.ownerId.toString() !== req.user!.id) {
        apiError(
          res,
          403,
          "FORBIDDEN",
          "You can only review membership requests for clubs you own.",
        );
        return;
      }

      const membership = await MembershipModel.findOne({
        _id: membershipId,
        clubId: id,
      });

      if (!membership) {
        apiError(res, 404, "NOT_FOUND", "Membership request not found.");
        return;
      }

      if (!canReviewMembership(membership.status, validation.status)) {
        apiError(
          res,
          409,
          "CONFLICT",
          "Only pending membership requests can be reviewed.",
        );
        return;
      }

      membership.status = validation.status;
      membership.respondedAt = new Date();
      await membership.save();

      res.status(200).json({
        membership: serializeMembership(membership, club.name),
      });
    } catch {
      apiError(
        res,
        500,
        "INTERNAL_ERROR",
        "Unable to review membership request.",
      );
    }
  },
);

export default router;
