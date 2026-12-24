import { Router } from "express";
import mongoose from "mongoose";
import { requireRole, type AuthenticatedRequest } from "../auth";
import type { ClubStatus } from "@/lib/club-constants";
import { serializePublicClub, type ClubDocumentLike } from "@/lib/clubs";
import { connectToDatabase } from "@/lib/database";
import Club from "@/lib/models/club";
import MembershipModel from "@/lib/models/membership";
import { apiError } from "../http";

const router = Router();

type DashboardClubDocument = {
  _id: { toString(): string };
  name: string;
  category: string;
  status: ClubStatus;
};

type PendingRequestCount = {
  _id: { toString(): string } | string;
  count: number;
};

type PendingRequestDocument = {
  _id: { toString(): string } | string;
  userId: { name?: string } | null;
  requestedAt: Date | string;
  reason?: string;
};

const requireOfficer = requireRole(
  ["club_officer"],
  "Only club officers can access this resource.",
);

/** Lists clubs owned by the signed-in officer along with pending membership counts. */
router.get("/clubs", requireOfficer, async (req: AuthenticatedRequest, res) => {
  try {
    await connectToDatabase();
    const clubDocs = (await Club.find({ ownerId: req.user!.id })
      .sort({ updatedAt: -1 })
      .lean()) as unknown as DashboardClubDocument[];

    const pendingRequestCounts: PendingRequestCount[] =
      clubDocs.length === 0
        ? []
        : await MembershipModel.aggregate<PendingRequestCount>([
            {
              $match: {
                clubId: { $in: clubDocs.map((club) => club._id) },
                status: "pending",
              },
            },
            { $group: { _id: "$clubId", count: { $sum: 1 } } },
          ]);

    const countByClubId = new Map(
      pendingRequestCounts.map(({ _id, count }) => [String(_id), count]),
    );

    const clubs = clubDocs.map((club) => {
      const id = club._id.toString();
      return {
        id,
        name: club.name,
        category: club.category,
        status: club.status,
        pendingRequestCount: countByClubId.get(id) ?? 0,
      };
    });

    res.status(200).json({ clubs });
  } catch {
    apiError(res, 500, "INTERNAL_ERROR", "Unable to load officer clubs.");
  }
});

/** Loads an owned club (any status) for the Edit Club Profile page. */
router.get(
  "/clubs/:id",
  requireOfficer,
  async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      apiError(res, 404, "NOT_FOUND", "Club not found.");
      return;
    }

    try {
      await connectToDatabase();
      const doc = (await Club.findOne({
        _id: id,
        ownerId: req.user!.id,
      }).lean()) as unknown as ClubDocumentLike | null;

      if (!doc) {
        apiError(res, 404, "NOT_FOUND", "Club not found.");
        return;
      }

      res.status(200).json({ club: serializePublicClub(doc) });
    } catch {
      apiError(res, 500, "INTERNAL_ERROR", "Unable to load club profile.");
    }
  },
);

/** Loads club name and pending membership requests for an owned club. */
router.get(
  "/clubs/:id/requests",
  requireOfficer,
  async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      apiError(res, 404, "NOT_FOUND", "Club not found.");
      return;
    }

    try {
      await connectToDatabase();
      const club = (await Club.findOne({
        _id: id,
        ownerId: req.user!.id,
      }).lean()) as { name: string } | null;

      if (!club) {
        apiError(res, 404, "NOT_FOUND", "Club not found.");
        return;
      }

      const requestDocs = (await MembershipModel.find({
        clubId: id,
        status: "pending",
      })
        .populate("userId", "name")
        .sort({ requestedAt: 1 })
        .lean()) as unknown as PendingRequestDocument[];

      const requests = requestDocs
        .filter((request) => request.userId !== null)
        .map((request) => ({
          id: request._id.toString(),
          studentName: request.userId?.name?.trim() || "Student",
          reason: request.reason,
          requestedAt:
            request.requestedAt instanceof Date
              ? request.requestedAt.toISOString()
              : new Date(request.requestedAt).toISOString(),
        }));

      res.status(200).json({ clubName: club.name, requests });
    } catch {
      apiError(
        res,
        500,
        "INTERNAL_ERROR",
        "Unable to load membership requests.",
      );
    }
  },
);

export default router;
