import { cookies } from "next/headers";
import { ApiError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { createSessionToken, verifySessionToken } from "@/lib/session";

/**
 * Real session auth. The session cookie holds a signed, self-expiring token
 * (see lib/session.ts) — not a raw user id. Route handlers call `requireUser()`;
 * server components call `getCurrentUser()`. Login/logout manage the cookie via
 * the helpers below.
 */
const SESSION_COOKIE = "scv_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

/** Issue a session cookie for `userId` (called after a successful login/register). */
export async function setSessionCookie(userId: string): Promise<void> {
  const token = createSessionToken(userId, SESSION_MAX_AGE * 1000);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

/** Remove the session cookie (logout). */
export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Resolve the authenticated user id from the signed cookie, or null. */
async function getSessionUserId(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

/** Require an authenticated caller; throws 401 if there's no valid session. */
export async function requireUser(): Promise<string> {
  const userId = await getSessionUserId();
  if (!userId) {
    throw new ApiError(401, "UNAUTHORIZED", "Authentication required");
  }
  return userId;
}

/** The current user's public fields, or null when not signed in. For pages. */
export async function getCurrentUser() {
  const userId = await getSessionUserId();
  if (!userId) return null;
  return prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: { id: true, email: true, displayName: true },
  });
}
