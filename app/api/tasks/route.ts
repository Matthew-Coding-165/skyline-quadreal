import { requireUser } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/http";
import { newId, updateStore } from "@/lib/store";
import type { TaskStatus } from "@/lib/types";

export async function POST(req: Request) {
  let user; try { user = await requireUser(); } catch { return fail("NOT_SIGNED_IN", "Sign in again.", 401); }
  const b = await readJson(req);
  const title = String(b.title || "").trim().slice(0, 200);
  if (!title) return fail("MISSING", "Give the decision a title.", 400);
  const task = updateStore((s) => {
    const t = { id: newId("task"), userId: user.id, title, detail: String(b.detail || "").slice(0, 600) || undefined, dueDate: /^\d{4}-\d{2}-\d{2}$/.test(b.dueDate || "") ? b.dueDate : undefined, status: "todo" as TaskStatus, source: "manual" as const, createdAt: new Date().toISOString() };
    s.tasks.push(t); return t;
  });
  return json({ task }, 201);
}
