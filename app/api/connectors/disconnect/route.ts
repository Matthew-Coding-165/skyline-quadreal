import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { fail } from "@/lib/http";
import { updateStore } from "@/lib/store";

export async function POST() {
  let user; try { user = await requireUser(); } catch { return fail("NOT_SIGNED_IN", "Sign in again.", 401); }
  updateStore((s) => {
    const u = s.users.find((x) => x.id === user.id);
    if (u) u.microsoft = undefined;
    delete s.connectorCache[user.id];
  });
  return NextResponse.json({ ok: true });
}
