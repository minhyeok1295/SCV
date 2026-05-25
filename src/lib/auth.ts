import { cookies } from "next/headers";
import { ApiError } from "@/lib/api";

/**
 * MVP placeholder for the Auth module.
 *
 * Resolves the current user id from the session cookie. The Auth module will
 * replace this with a verified, signed session and a real login flow. Every
 * protected route handler calls this first, so swapping the implementation
 * later requires no changes to the Todo handlers.
 */
export async function requireUser(): Promise<string> {
  const session = (await cookies()).get("scv_session")?.value;
  if (!session) {
    throw new ApiError(401, "UNAUTHORIZED", "Authentication required");
  }
  return session;
}
