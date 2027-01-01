import { NextResponse } from "next/server";
import { clearAuthCookies, destroySession, requireUser } from "@/lib/auth";
import { fail } from "@/lib/http";
import { updateStore } from "@/lib/store";

export async function POST() {
  let user; try { user = await requireUser(); } catch { return fail("NOT_SIGNED_IN", "Sign in again.", 401); }
  updateStore((s) => {
    s.users = s.users.filter((u) => u.id !== user.id);
    s.tasks = s.tasks.filter((t) => t.userId !== user.id);
    s.briefings = s.briefings.filter((b) => b.userId !== user.id);
    s.focusSessions = s.focusSessions.filter((f) => f.userId !== user.id);
    delete s.connectorCache[user.id];
    for (const k of Object.keys(s.sessions)) if (s.sessions[k] === user.id) delete s.sessions[k];
  });
  await destroySession(); await clearAuthCookies();
  return NextResponse.json({ ok: true });
}
