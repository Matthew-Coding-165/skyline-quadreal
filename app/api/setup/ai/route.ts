import { testAiKey } from "@/lib/ai";
import { fail, json, readJson, setupAllowed } from "@/lib/http";
import { updateStore } from "@/lib/store";

/** Saves the AI API key server-side after a tiny live test request (same pattern as MindWick). */
export async function POST(req: Request) {
  if (!setupAllowed(req)) return fail("SETUP_LOCKED", "Setup is locked. Present the owner setup token.", 403);
  const b = await readJson(req);
  const apiKey = String(b.apiKey || "").trim();
  const baseUrl = String(b.baseUrl || "https://integrate.api.nvidia.com/v1").trim();
  const model = String(b.model || "nvidia/nemotron-3-ultra-550b-a55b").trim();
  const visionModel = String(b.visionModel || "").trim() || undefined;
  if (!apiKey) return fail("MISSING", "Paste your AI API key first.", 400);
  try { await testAiKey(apiKey, baseUrl, model); }
  catch (e: any) { return fail("AI_REJECTED", e?.message || "The AI provider rejected this key.", 400); }
  updateStore((s) => { s.settings.aiApiKey = apiKey; s.settings.aiBaseUrl = baseUrl; s.settings.aiModel = model; if (visionModel) s.settings.aiVisionModel = visionModel; });
  return json({ ok: true, message: "AI key saved — live test passed." });
}
