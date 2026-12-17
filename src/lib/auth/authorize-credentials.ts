import { connectToDatabase } from "../database";
import { findUserForAuthentication } from "../models/user";
import { verifyPassword } from "../password";

export async function authorizeCredentials(
  credentials: Partial<Record<string, unknown>> | undefined,
) {
  if (
    typeof credentials?.email !== "string" ||
    typeof credentials.password !== "string"
  ) {
    return null;
  }

  const email = credentials.email.trim().toLowerCase();
  const password = credentials.password;

  if (!email || !password) {
    return null;
  }

  await connectToDatabase();

  const user = await findUserForAuthentication(email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
