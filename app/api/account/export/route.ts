import { requireUser } from "@/lib/auth";
import { json } from "@/lib/http";
import { readStore } from "@/lib/store";

export async function GET() {
  const user = await requireUser().catch(() => null);
  if (!user) return json({ error: { code: "NOT_SIGNED_IN", message: "Sign in again." } }, 401);
  const s = readStore();
  const { microsoft, ...safeUser } = s.users.find((u) => u.id === user.id) || user;
  return json({
    exportedAt: new Date().toISOString(),
    user: safeUser,
    microsoftConnected: Boolean(microsoft),
    tasks: s.tasks.filter((t) => t.userId === user.id),
    briefings: s.briefings.filter((b) => b.userId === user.id),
    focusSessions: s.focusSessions.filter((f) => f.userId === user.id),
  });
}
