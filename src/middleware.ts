import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * First line of defense for page navigations: if there's no session cookie,
 * send the visitor to /login. This is a cheap *presence* check (no signature
 * verification, which would need crypto unavailable on the Edge runtime) — the
 * real verification happens server-side in `requireUser()` / `getCurrentUser()`.
 *
 * We deliberately do NOT redirect cookie-holders away from /login here: an
 * invalid-but-present cookie would otherwise ping-pong between /login and the
 * server-side guard. The auth pages handle "already signed in" themselves.
 */
const SESSION_COOKIE = "scv_session";
const PUBLIC_PATHS = ["/login", "/register"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (!isPublic && !req.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return NextResponse.next();
}

export const config = {
  // Everything except API routes, Next internals, and static assets.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
