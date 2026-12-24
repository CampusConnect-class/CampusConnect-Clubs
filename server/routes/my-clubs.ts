import { Router } from "express";
import { requireRole, type AuthenticatedRequest } from "../auth";
import { connectToDatabase } from "@/lib/database";
import {
  serializeMembership,
  type MembershipDocumentLike,
} from "@/lib/membership-contract";
import MembershipModel from "@/lib/models/membership";
import { apiError } from "../http";

const router = Router();

router.get(
  "/",
  requireRole(["student"], "Only students can view My Clubs."),
  async (req: AuthenticatedRequest, res) => {
    try {
      await connectToDatabase();

      const docs = (await MembershipModel.find({ userId: req.user!.id })
        .populate("clubId", "name")
        .sort({ requestedAt: -1 })
        .lean()) as unknown as Array<
        MembershipDocumentLike & {
          clubId: { _id: { toString(): string }; name?: string } | string;
        }
      >;

      const memberships = docs.map((doc) => {
        const clubName =
          typeof doc.clubId === "object" &&
          doc.clubId !== null &&
          "name" in doc.clubId &&
          typeof doc.clubId.name === "string"
            ? doc.clubId.name
            : "";

        return serializeMembership(doc, clubName);
      });

      res.status(200).json({ memberships });
    } catch {
      apiError(res, 500, "INTERNAL_ERROR", "Unable to load memberships.");
    }
  },
);

export default router;
