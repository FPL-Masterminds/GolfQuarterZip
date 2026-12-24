import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { MARKET_COOKIE, isPublicMarket, marketFromPathname } from "@/lib/market/types";

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    return NextResponse.next();
  }

  const pathMarket = marketFromPathname(pathname);
  const response = NextResponse.next();
  response.headers.set("x-gqz-market", pathMarket);

  const cookieMarket = request.cookies.get(MARKET_COOKIE)?.value;
  if (isPublicMarket(cookieMarket ?? "")) {
    response.headers.set("x-gqz-market-preference", cookieMarket!);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};