import { NextResponse } from "next/server";
import { createSession, getOrCreateDemoUser, setSessionCookie } from "@/lib/auth";
import { getAppUrl } from "@/lib/config";
export async function GET(req: Request) {
  const u = getOrCreateDemoUser();
  await setSessionCookie(createSession(u.id));
  return NextResponse.redirect(`${getAppUrl(req)}/app`);
}
