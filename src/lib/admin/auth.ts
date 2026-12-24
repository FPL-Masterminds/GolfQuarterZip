import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readSessionToken } from "@/lib/admin/session-token";

export const SESSION_COOKIE = "gqz_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export async function isAdminSession(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return readSessionToken(token, process.env.AUTH_SECRET);
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdminSession())) redirect("/admin/login/");
}

export async function requireAdminApi(): Promise<Response | null> {
  if (await isAdminSession()) return null;
  return Response.json({ error: "Sign in required." }, { status: 401 });
}
