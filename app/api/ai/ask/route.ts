import { requireUser, rollDaily } from "@/lib/auth";
import { askPresident } from "@/lib/ai";
import { fail, json, readJson } from "@/lib/http";
import { AI_DAILY_LIMIT } from "@/lib/limits";
import { newId, readStore, updateStore } from "@/lib/store";
import type { AskMode } from "@/lib/types";

const MODES: AskMode[] = ["brief", "steps", "talking", "analyse"];

export async function POST(req: Request) {
  let user; try { user = await requireUser(); } catch { return fail("NOT_SIGNED_IN", "Sign in again.", 401); }
  const b = await readJson(req);
  const question = String(b.question || "").trim();
  const mode = (MODES.includes(b.mode) ? b.mode : "brief") as AskMode;
  if (question.length < 3) return fail("TOO_SHORT", "Type a question first.", 400);
  const store = readStore();
  const me = store.users.find((u) => u.id === user.id)!;
  rollDaily(me);
  if (me.aiUsesCount >= AI_DAILY_LIMIT) return fail("LIMIT_REACHED", `Daily Ask limit (${AI_DAILY_LIMIT}) reached. It resets tomorrow.`, 402);
  // M365 context: recent cached mail/calendar/files, so briefs use real work, not guesses.
  const cache = store.connectorCache[me.id];
  const context = cache ? [
    "Outlook (recent):", ...(cache.mail || []).map((m) => `- ${m.title} ${m.meta ? `(${m.meta})` : ""}`),
    "Calendar (next 7 days):", ...(cache.calendar || []).map((m) => `- ${m.title} ${m.meta ? `(${m.meta})` : ""}`),
    "Files (recent):", ...(cache.files || []).map((m) => `- ${m.title}`),
  ].join("\n") : undefined;
  try {
    const { answer, source } = await askPresident(question, mode, context);
    const saved = updateStore((s) => {
      const u = s.users.find((x) => x.id === me.id)!; rollDaily(u); u.aiUsesCount += 1;
      const briefing = { id: newId("brief"), userId: me.id, question, mode, answer, createdAt: new Date().toISOString() };
      s.briefings.push(briefing);
      return { briefing, remaining: AI_DAILY_LIMIT - u.aiUsesCount };
    });
    return json({ result: { answer, source, mode }, briefing: saved.briefing, remaining: saved.remaining, limit: AI_DAILY_LIMIT });
  } catch (e: any) { return fail("AI_ERROR", e?.message || "Ask failed. Try again.", 502); }
}
