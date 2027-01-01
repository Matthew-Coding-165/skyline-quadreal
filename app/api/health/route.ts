import { json } from "@/lib/http";
export const dynamic = "force-dynamic";
export async function GET() { return json({ ok: true, app: "quadreal-president-ai", microsoftOnly: true, google: false, ts: new Date().toISOString() }); }
