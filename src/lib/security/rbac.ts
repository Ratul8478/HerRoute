import { getAuthenticatedUser, type AuthSessionUser } from "@/lib/auth/session";
import type { SessionRole } from "@/lib/security/session-token";

export class ForbiddenError extends Error {
  constructor(message = "You do not have permission to perform this action.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/**
 * Enforces Role-Based Access Control (RBAC) on server actions & API routes.
 */
export async function requireRole(
  allowedRoles: SessionRole[]
): Promise<AuthSessionUser> {
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new ForbiddenError("Authentication required.");
  }
  if (!allowedRoles.includes(user.role)) {
    throw new ForbiddenError(`Requires one of roles: ${allowedRoles.join(", ")}`);
  }
  return user;
}
