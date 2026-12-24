import type { UserRole } from "@/lib/user-constants";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
