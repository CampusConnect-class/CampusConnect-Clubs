import { InferSchemaType, model, models, Schema } from "mongoose";
import { USER_ROLES, type UserRole } from "../user-constants";

function omitPasswordHash(
  _document: unknown,
  returned: Record<string, unknown>,
): Record<string, unknown> {
  delete returned.passwordHash;
  return returned;
}

export const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: "student",
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: omitPasswordHash,
    },
    toObject: {
      transform: omitPasswordHash,
    },
  },
);

export type IUser = InferSchemaType<typeof userSchema>;

const User = models.User || model<IUser>("User", userSchema);

export type CredentialUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
};

export async function findUserForAuthentication(
  email: string,
): Promise<CredentialUser | null> {
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user) {
    return null;
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    passwordHash: user.passwordHash,
  };
}

export default User;
