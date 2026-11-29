import { NextResponse, type NextRequest } from "next/server";

import {
  adminCookieOptions,
  createAdminSession,
  isAdminConfigured,
  verifyAccessToken,
} from "@/lib/admin/auth";
import { ADMIN_COOKIE } from "@/lib/admin/constants";

function notFound(): NextResponse {
  return new NextResponse(null, {
    status: 404,
    headers: {
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export function GET(request: NextRequest) {
  if (!isAdminConfigured()) return notFound();

  const token = request.nextUrl.searchParams.get("token");
  if (!verifyAccessToken(token)) return notFound();

  const session = createAdminSession();
  if (!session) return notFound();

  const secure =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.nextUrl.protocol === "https:";

  const response = NextResponse.redirect(new URL("/admin", request.url));
  response.cookies.set(ADMIN_COOKIE, session, adminCookieOptions(secure));
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");

  return response;
}
