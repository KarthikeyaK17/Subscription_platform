import { NextResponse, type NextRequest } from "next/server";
import { isDemoMode } from "@/lib/env";
import { updateSession } from "@/utils/supabase/middleware";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const sessionResponse = await updateSession(request);

  if (isDemoMode) {
    return sessionResponse;
  }

  if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) {
    const hasSession = request.cookies.has("sb-access-token");

    if (!hasSession) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("redirectTo", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return sessionResponse;
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
