import { cookies } from "next/headers";
import { verifyPassword } from "@/lib/admin/password";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/admin/auth";
import { createSessionToken } from "@/lib/admin/session-token";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  const password = body?.password ?? "";
  const stored = process.env.ADMIN_PASSWORD_HASH;
  const secret = process.env.AUTH_SECRET;
  if (!stored || !secret) {
    return Response.json({ error: "Admin login is not configured." }, { status: 503 });
  }
  const ok = password.length > 0 && (await verifyPassword(password, stored));
  if (!ok) return Response.json({ error: "That password is not correct." }, { status: 401 });

  const token = await createSessionToken(secret, SESSION_MAX_AGE);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return Response.json({ ok: true });
}
