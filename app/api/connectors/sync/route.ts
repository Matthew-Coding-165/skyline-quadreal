import { requireUser } from "@/lib/auth";
import { fail, json } from "@/lib/http";
import { refreshMicrosoftToken, syncMicrosoft } from "@/lib/microsoft";
import { readStore, updateStore } from "@/lib/store";

/** Live Microsoft Graph sync (Outlook, Calendar, OneDrive/SharePoint, To Do). Refreshes the token if needed. */
export async function POST() {
  let user; try { user = await requireUser(); } catch { return fail("NOT_SIGNED_IN", "Sign in again.", 401); }
  const me = readStore().users.find((u) => u.id === user.id);
  if (!me?.microsoft?.accessToken) return fail("NOT_CONNECTED", "Connect Microsoft 365 first.", 400);
  try {
    let token = me.microsoft.accessToken;
    if (me.microsoft.refreshToken && (!me.microsoft.expiresAt || me.microsoft.expiresAt < Date.now() + 60_000)) {
      const r = await refreshMicrosoftToken(me.microsoft.refreshToken);
      token = r.accessToken;
      updateStore((s) => { const u = s.users.find((x) => x.id === me.id); if (u?.microsoft) { u.microsoft.accessToken = r.accessToken; u.microsoft.refreshToken = r.refreshToken; u.microsoft.expiresAt = r.expiresAt; } });
    }
    const data = await syncMicrosoft(token);
    updateStore((s) => { s.connectorCache[me.id] = data; });
    return json({ connectors: data });
  } catch (e: any) { return fail("SYNC_FAILED", e?.message || "Microsoft sync failed. Reconnect Microsoft 365.", 502); }
}
