import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readSessionToken } from "@/lib/admin/session-token";
import { MARKET_COOKIE, isPublicMarket, marketFromPathname } from "@/lib/market/types";

function withMarketHeaders(request: NextRequest, response: NextResponse) {
  const pathname = request.nextUrl.pathname;
  const pathMarket = marketFromPathname(pathname);
  response.headers.set("x-gqz-market", pathMarket);
  const cookieMarket = request.cookies.get(MARKET_COOKIE)?.value;
  if (isPublicMarket(cookieMarket ?? "")) {
    response.headers.set("x-gqz-market-preference", cookieMarket!);
  }
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/admin/login" || pathname === "/admin/login/";
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminApi = pathname.startsWith("/api/admin/");
  const isLoginApi = pathname === "/api/admin/login" || pathname === "/api/admin/login/";
  const isAdminArea = isAdminPage || isAdminApi;

  if (!isAdminArea) {
    return withMarketHeaders(request, NextResponse.next());
  }

  if (isLogin || isLoginApi) {
    return withMarketHeaders(request, NextResponse.next());
  }

  const signedIn = await readSessionToken(
    request.cookies.get("gqz_admin")?.value,
    process.env.AUTH_SECRET,
  );
  if (signedIn) {
    return withMarketHeaders(request, NextResponse.next());
  }

  if (isAdminApi) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const login = new URL("/admin/login/", request.url);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};