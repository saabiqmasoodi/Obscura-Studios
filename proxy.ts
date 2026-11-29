import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_ACCESS_PATH, ADMIN_COOKIE } from "@/lib/admin/constants";

/**
 * Optimistic gate only. The admin layout verifies the signed session, and
 * every server action calls requireAdmin() before touching content.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === ADMIN_ACCESS_PATH) {
    return NextResponse.next();
  }

  if (request.cookies.has(ADMIN_COOKIE)) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: ["/admin/:path*"],
};
