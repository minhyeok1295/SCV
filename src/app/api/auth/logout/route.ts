import { clearSessionCookie } from "@/lib/auth";
import { errorResponse } from "@/lib/api";

// POST /api/auth/logout — clear the session cookie.
export async function POST() {
  try {
    await clearSessionCookie();
    return new Response(null, { status: 204 });
  } catch (err) {
    return errorResponse(err);
  }
}
