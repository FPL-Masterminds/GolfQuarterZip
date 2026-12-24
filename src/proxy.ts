import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readSessionToken } from "@/lib/admin/session-token";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/admin/login" || pathname === "/admin/login/";
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminApi = pathname.startsWith("/api/admin/");
  const isLoginApi = pathname === "/api/admin/login" || pathname === "/api/admin/login/";

  if ((!isAdminPage && !isAdminApi) || isLogin || isLoginApi) {
    return NextResponse.next();
  }

  const signedIn = await readSessionToken(
    request.cookies.get("gqz_admin")?.value,
    process.env.AUTH_SECRET,
  );
  if (signedIn) return NextResponse.next();

  if (isAdminApi) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const login = new URL("/admin/login/", request.url);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
