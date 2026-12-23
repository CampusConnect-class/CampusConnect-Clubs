import { InferSchemaType, model, models, Schema } from "mongoose";
import { MEMBERSHIP_STATUSES } from "@/types/membership";

export const membershipSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    clubId: {
      type: Schema.Types.ObjectId,
      ref: "Club",
      required: true,
    },
    status: {
      type: String,
      enum: MEMBERSHIP_STATUSES,
      default: "pending",
      required: true,
    },
    reason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    requestedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

membershipSchema.index({ userId: 1, clubId: 1 }, { unique: true });

export type IMembership = InferSchemaType<typeof membershipSchema>;

const MembershipModel =
  models.Membership || model<IMembership>("Membership", membershipSchema);

export default MembershipModel;
