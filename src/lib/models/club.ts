import { InferSchemaType, model, models, Schema } from "mongoose";
import { CLUB_STATUSES } from "../club-constants";

export const clubSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
    },
    campus: {
      type: String,
      trim: true,
    },
    contactDetails: {
      type: String,
      trim: true,
    },
    membershipInfo: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: CLUB_STATUSES,
      default: "draft",
      required: true,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

export type IClub = InferSchemaType<typeof clubSchema>;

const Club = models.Club || model<IClub>("Club", clubSchema);

export default Club;
