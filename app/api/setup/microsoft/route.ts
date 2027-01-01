import { updateStore } from "@/lib/store";
import { fail, json, readJson, setupAllowed } from "@/lib/http";
import { testMicrosoftCredentials } from "@/lib/microsoft";

/** Saves Entra app credentials server-side after verifying them with Microsoft. */
export async function POST(req: Request) {
  if (!setupAllowed(req)) return fail("SETUP_LOCKED", "Setup is locked. Present the owner setup token.", 403);
  const { clientId, clientSecret, tenantId } = await readJson(req);
  const id = String(clientId || "").trim(), secret = String(clientSecret || "").trim(), tenant = String(tenantId || "common").trim() || "common";
  if (!id || !secret) return fail("MISSING", "Paste both the Application (client) ID and a client secret Value.", 400);
  try { await testMicrosoftCredentials(id, secret, tenant); }
  catch (e: any) { return fail("MICROSOFT_REJECTED", e?.message || "Microsoft rejected these credentials.", 400); }
  updateStore((s) => { s.settings.microsoftClientId = id; s.settings.microsoftClientSecret = secret; s.settings.microsoftTenantId = tenant; });
  return json({ ok: true, message: "Microsoft 365 credentials saved and verified. Now tap Continue with Microsoft." });
}
