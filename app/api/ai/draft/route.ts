import { requireUser, rollDaily } from "@/lib/auth";
import { polishDraft } from "@/lib/ai";
import { fail, json, readJson } from "@/lib/http";
import { DRAFT_DAILY_LIMIT } from "@/lib/limits";
import { readStore, updateStore } from "@/lib/store";

export async function POST(req: Request) {
  let user; try { user = await requireUser(); } catch { return fail("NOT_SIGNED_IN", "Sign in again.", 401); }
  const b = await readJson(req);
  const text = String(b.text || "").trim();
  const tone = ["board", "investor", "internal", "concise"].includes(b.tone) ? b.tone : "board";
  if (text.length < 30) return fail("TOO_SHORT", "Paste at least a few sentences of your own draft.", 400);
  if (text.length > 6000) return fail("TOO_LONG", "Keep drafts under 6,000 characters per polish.", 400);
  const me = readStore().users.find((u) => u.id === user.id)!;
  rollDaily(me);
  if (me.draftUsesCount >= DRAFT_DAILY_LIMIT) return fail("LIMIT_REACHED", `Daily Drafts limit (${DRAFT_DAILY_LIMIT}) reached. Resets tomorrow.`, 402);
  try {
    const r = await polishDraft(text, tone);
    const remaining = updateStore((s) => { const u = s.users.find((x) => x.id === me.id)!; rollDaily(u); u.draftUsesCount += 1; return DRAFT_DAILY_LIMIT - u.draftUsesCount; });
    return json({ result: { rewritten: r.rewritten, source: r.source, notes: r.notes, wordsBefore: text.split(/\s+/).length, wordsAfter: r.rewritten.split(/\s+/).filter(Boolean).length }, remaining, limit: DRAFT_DAILY_LIMIT });
  } catch (e: any) { return fail("AI_ERROR", e?.message || "Draft polish failed.", 502); }
}
