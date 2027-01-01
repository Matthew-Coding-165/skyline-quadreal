import { NextResponse } from "next/server";
import { setStateCookie } from "@/lib/auth";
import { getAppUrl } from "@/lib/config";
import { getMicrosoftCredentials, microsoftAuthorizeUrl } from "@/lib/microsoft";

export async function GET(req: Request) {
  const c = getMicrosoftCredentials();
  if (!c.configured)
    return NextResponse.redirect(new URL("/app/connectors?appError=microsoft-not-configured", req.url));
  const state = crypto.randomUUID();
  await setStateCookie(state);
  const redirectUri = `${getAppUrl(req)}/api/auth/microsoft/callback`;
  return NextResponse.redirect(microsoftAuthorizeUrl(redirectUri, state));
}
