import { requireUser } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/http";
import { updateStore } from "@/lib/store";

/** Delete a saved briefing from the Library. */
export async function DELETE(req: Request) {
  let user; try { user = await requireUser(); } catch { return fail("NOT_SIGNED_IN", "Sign in again.", 401); }
  const b = await readJson(req);
  const id = String(b.id || "");
  if (!id) return fail("MISSING", "Missing briefing id.", 400);
  updateStore((s) => { s.briefings = s.briefings.filter((x) => !(x.id === id && x.userId === user.id)); });
  return json({ ok: true });
}
