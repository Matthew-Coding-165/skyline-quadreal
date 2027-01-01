import { requireUser } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/http";
import { newId, updateStore } from "@/lib/store";

export async function POST(req: Request) {
  let user; try { user = await requireUser(); } catch { return fail("NOT_SIGNED_IN", "Sign in again.", 401); }
  const b = await readJson(req);
  const planned = Math.min(180, Math.max(1, Number(b.plannedMinutes) || 25));
  const actual = Math.min(180 * 60, Math.max(0, Number(b.actualSeconds) || 0));
  const session = updateStore((s) => {
    const f = { id: newId("focus"), userId: user.id, plannedMinutes: planned, actualSeconds: actual, label: String(b.label || "").slice(0, 120) || undefined, completed: Boolean(b.completed), createdAt: new Date().toISOString() };
    s.focusSessions.push(f); return f;
  });
  return json({ session }, 201);
}
