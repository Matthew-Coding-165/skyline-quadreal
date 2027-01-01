import { NextResponse } from "next/server";
import { createSession, getStateCookie, setSessionCookie, upsertMicrosoftUser } from "@/lib/auth";
import { getAppUrl } from "@/lib/config";
import { exchangeMicrosoftCode } from "@/lib/microsoft";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const base = getAppUrl(req);
  const failTo = (msg: string) => NextResponse.redirect(`${base}/login?appError=${encodeURIComponent(msg)}`);
  const err = url.searchParams.get("error_description") || url.searchParams.get("error");
  if (err) return failTo(err);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code) return failTo("Microsoft did not return a code. Try Connect again.");
  if (!state || state !== (await getStateCookie())) return failTo("Sign-in session expired. Try Connect again.");
  try {
    const info = await exchangeMicrosoftCode(code, `${base}/api/auth/microsoft/callback`);
    if (!info.email) return failTo("Microsoft connected but returned no email. Check the Mail/User.Read scopes and try again.");
    const user = upsertMicrosoftUser(info);
    await setSessionCookie(createSession(user.id));
    return NextResponse.redirect(`${base}/app`);
  } catch (e: any) {
    return failTo(e?.message || "Microsoft sign-in failed.");
  }
}
