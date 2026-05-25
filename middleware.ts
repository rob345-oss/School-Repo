import { NextResponse, type NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";

/** Finance routes live under `/finance/*`; bare `/subscriptions` would 404. */
export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/subscriptions" || path === "/subscription") {
    const url = request.nextUrl.clone();
    url.pathname = "/finance/subscriptions";
    return NextResponse.redirect(url);
  }
  if (path === "/business-build" || path.startsWith("/business-build/")) {
    const url = request.nextUrl.clone();
    const rest = path === "/business-build" ? "" : path.slice("/business-build".length);
    url.pathname = `/growth/business-build${rest}`;
    return NextResponse.redirect(url);
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
