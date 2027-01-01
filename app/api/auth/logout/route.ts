import { NextResponse } from "next/server";
import { clearAuthCookies, destroySession } from "@/lib/auth";
import { getAppUrl } from "@/lib/config";
export async function GET(req: Request) {
  await destroySession(); await clearAuthCookies();
  return NextResponse.redirect(`${getAppUrl(req)}/`);
}
export async function POST() { await destroySession(); await clearAuthCookies(); return NextResponse.json({ ok: true }); }
