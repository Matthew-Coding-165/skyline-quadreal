import { json } from "@/lib/http";
export const dynamic = "force-dynamic";
export async function GET() { return json({ ok: true, app: "skyline-quadreal", microsoftOnly: true, google: false, ts: new Date().toISOString() }); }
