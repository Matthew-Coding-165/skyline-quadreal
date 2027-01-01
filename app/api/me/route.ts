import { getCurrentUser, rollDaily } from "@/lib/auth";
import { getClientConfig, toPublicUser } from "@/lib/config";
import { demoConnectors } from "@/lib/demo";
import { fail, json } from "@/lib/http";
import { readStore, updateStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const config = getClientConfig(req);
  const user = await getCurrentUser();
  if (!user) return json({ user: null, config });
  // roll daily meters
  updateStore((s) => { const u = s.users.find((x) => x.id === user.id); if (u) rollDaily(u); });
  const fresh = readStore();
  const me = fresh.users.find((x) => x.id === user.id) || user;
  const tasks = fresh.tasks.filter((t) => t.userId === me.id);
  const briefings = fresh.briefings.filter((b) => b.userId === me.id).slice(-50).reverse();
  const focus = fresh.focusSessions.filter((f) => f.userId === me.id).slice(-30).reverse();
  const connectors = me.mode === "demo" ? demoConnectors() : (fresh.connectorCache[me.id] || { mail: [], calendar: [], files: [], tasks: [] });
  return json({ user: toPublicUser(me), config, tasks, briefings, focusSessions: focus, connectors });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("NOT_SIGNED_IN", "Sign in again.", 401);
  const body = await req.json().catch(() => ({}));
  updateStore((s) => {
    const u = s.users.find((x) => x.id === user.id);
    if (!u) return;
    if (typeof body.name === "string" && body.name.trim()) u.name = body.name.trim().slice(0, 80);
    if (typeof body.title === "string") u.title = body.title.slice(0, 120);
    if (typeof body.email === "string" && body.email.trim() && u.mode === "demo") u.email = body.email.trim().slice(0, 120);
  });
  return json({ ok: true });
}
