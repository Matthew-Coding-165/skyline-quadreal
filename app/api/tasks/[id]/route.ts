import { requireUser } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/http";
import { updateStore } from "@/lib/store";
import type { TaskStatus } from "@/lib/types";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let user; try { user = await requireUser(); } catch { return fail("NOT_SIGNED_IN", "Sign in again.", 401); }
  const { id } = await params;
  const b = await readJson(req);
  const ok = updateStore((s) => {
    const t = s.tasks.find((x) => x.id === id && x.userId === user.id);
    if (!t) return false;
    if (["todo", "doing", "done"].includes(b.status)) t.status = b.status as TaskStatus;
    if (typeof b.title === "string" && b.title.trim()) t.title = b.title.trim().slice(0, 200);
    if (typeof b.dueDate === "string") t.dueDate = /^\d{4}-\d{2}-\d{2}$/.test(b.dueDate) ? b.dueDate : undefined;
    return true;
  });
  if (!ok) return fail("NOT_FOUND", "Decision not found.", 404);
  return json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  let user; try { user = await requireUser(); } catch { return fail("NOT_SIGNED_IN", "Sign in again.", 401); }
  const { id } = await params;
  updateStore((s) => { s.tasks = s.tasks.filter((t) => !(t.id === id && t.userId === user.id)); });
  return json({ ok: true });
}
