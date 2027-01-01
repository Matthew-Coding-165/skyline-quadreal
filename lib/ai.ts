import { readStore } from "./store";
import type { AskMode } from "./types";

/** AI brain: NVIDIA NIM primary (same as MindWick), any OpenAI-compatible endpoint as fallback. Demo answers when no key. */

export type AiRuntime = { configured: boolean; apiKey: string; baseUrl: string; model: string; visionModel: string; label: string; source: string };

export function getAiRuntime(): AiRuntime {
  const s = readStore().settings;
  if (s.aiApiKey)
    return { configured: true, apiKey: s.aiApiKey, baseUrl: (s.aiBaseUrl || "https://integrate.api.nvidia.com/v1").replace(/\/+$/, ""), model: s.aiModel || "nvidia/nemotron-3-ultra-550b-a55b", visionModel: s.aiVisionModel || "nvidia/nemotron-3.5-super-vl-120b-a12b", label: "Your connected AI key", source: "stored" };
  const nv = process.env.NVIDIA_API_KEY || "";
  if (nv)
    return { configured: true, apiKey: nv, baseUrl: (process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1").replace(/\/+$/, ""), model: process.env.NVIDIA_MODEL || "nvidia/nemotron-3-ultra-550b-a55b", visionModel: process.env.NVIDIA_VISION_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b", label: "NVIDIA NIM", source: "env" };
  const fb = process.env.AI_API_KEY || process.env.OPENAI_API_KEY || "";
  if (fb)
    return { configured: true, apiKey: fb, baseUrl: (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, ""), model: process.env.AI_MODEL || "gpt-4o-mini", visionModel: process.env.AI_MODEL || "gpt-4o-mini", label: "OpenAI-compatible AI", source: "env" };
  return { configured: false, apiKey: "", baseUrl: "", model: "", visionModel: "", label: "", source: "none" };
}

async function chat(runtime: AiRuntime, system: string, user: string, maxTokens = 1600): Promise<string> {
  const res = await fetch(`${runtime.baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${runtime.apiKey}` },
    body: JSON.stringify({
      model: runtime.model, temperature: 0.45, top_p: 0.95, max_tokens: maxTokens,
      chat_template_kwargs: { enable_thinking: false },
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
    }),
  });
  const j: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j?.error?.message || j?.detail || `AI provider returned ${res.status}`);
  const text = j?.choices?.[0]?.message?.content;
  if (!text) throw new Error("AI provider returned an empty answer. Try again, or check the model name in Settings → AI.");
  return String(text).trim();
}

export async function testAiKey(apiKey: string, baseUrl: string, model: string): Promise<void> {
  const runtime: AiRuntime = { configured: true, apiKey, baseUrl: baseUrl.replace(/\/+$/, ""), model, visionModel: model, label: "test", source: "test" };
  await chat(runtime, "You are a connection test. Reply with exactly: OK", "ping", 128);
}

const PRESIDENT = `You are the executive-briefing AI inside QuadReal President AI, a private workspace for the President of QuadReal Property Group, a global real estate investment, development and management company.
Rules: be direct, board-ready and specific. Lead with the answer/recommendation, then the evidence. Name people, assets, numbers and dates exactly as given; never invent figures, tenants, deals or quotes. If something is missing, say what is missing and who likely owns it. Plain executive English, short sentences. The user's own instructions (length, format, tone, "just the risks") override defaults.`;

const MODE_SUFFIX: Record<AskMode, string> = {
  brief: "Produce a one-page executive brief: Situation, Recommendation, Risks, Numbers that matter, Next decision needed.",
  steps: "Break this into ordered next steps with owners where obvious, deadlines, and the single first action.",
  talking: "Write crisp talking points the President can say out loud: opening line, three points, likely challenge + response, close.",
  analyse: "Analyse the supplied text: key facts, what changed, exposure/opportunity for QuadReal, and questions to ask next.",
};

export async function askPresident(question: string, mode: AskMode, context?: string): Promise<{ answer: string; source: "live" | "demo" }> {
  const rt = getAiRuntime();
  const user = `${MODE_SUFFIX[mode]}\n\n${context ? `Context from Microsoft 365 / documents:\n${context.slice(0, 8000)}\n\n` : ""}Request:\n${question}`;
  if (!rt.configured) return { answer: demoAnswer(question, mode), source: "demo" };
  return { answer: await chat(rt, PRESIDENT, user), source: "live" };
}

const TONE_SUFFIX: Record<string, string> = {
  board: "Board tone: formal, evidence-led, no hype. Keep every fact, name, number and date. Tighten structure.",
  investor: "Investor tone: confident and quantified, candid about risk. Keep every fact, name, number and date.",
  internal: "Internal tone: direct, plain, action-oriented. Keep every fact, name, number and date.",
  concise: "Concise tone: cut filler hard, keep every fact, name, number and date.",
};
const STIFF: Array<[RegExp, string]> = [
  [/\bleverage synergies\b/gi, "work together"],
  [/\butilize\b/gi, "use"],
  [/\bat the end of the day,?\s*/gi, ""],
  [/\bmoving forward,?\s*/gi, ""],
  [/\bit is important to note that\s*/gi, ""],
  [/\bfurthermore,?\s*/gi, "Also, "],
  [/\bdue to the fact that\b/gi, "because"],
];

export async function polishDraft(text: string, tone: string): Promise<{ rewritten: string; source: "live" | "demo"; notes: string[] }> {
  const rt = getAiRuntime();
  if (!rt.configured) {
    let out = text;
    const notes: string[] = [];
    for (const [re, rep] of STIFF) if (re.test(out)) { notes.push(`Cleaned stiff phrasing (${re.source}).`); out = out.replace(re, rep); }
    out = out.replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1").trim();
    return { rewritten: out, source: "demo", notes: notes.length ? notes : ["Demo polisher: tidy-up only. Connect an AI key for full rewrites."] };
  }
  const rewritten = await chat(rt,
    `You polish the President's own draft. ${TONE_SUFFIX[tone] || TONE_SUFFIX.board} Add nothing new; invent no facts. Return only the rewritten draft.`,
    text, 1600);
  return { rewritten, source: "live", notes: ["Rewritten by your connected AI. Facts, names and numbers kept."] };
}

function demoAnswer(q: string, mode: AskMode): string {
  const topic = q.trim().slice(0, 120) || "your question";
  const shape: Record<AskMode, string> = {
    brief: `**Situation**\nIn demo mode, this is a placeholder brief on: ${topic}.\n\n**Recommendation**\nConnect your AI key (Settings → AI) and Microsoft 365, then ask again for a brief built on your real mail, calendar and files.\n\n**Risks**\nActing on sample figures. Do not use this text externally.\n\n**Next decision needed**\nConnect both keys from the gate so briefs use your real QuadReal context.`,
    steps: `**First action (2 minutes)**\nOpen the item in Outlook or OneDrive and confirm the owner.\n\n**Then**\n1. Confirm the decision and deadline with the owner.\n2. Draft the decision note in Drafts.\n3. Put a 15-minute decision slot on the calendar.\n\nDemo mode — connect an AI key for steps built from your real context: ${topic}.`,
    talking: `**Opening line**\n"Let me give you the short version, then the evidence."\n\n**Three points**\n1. Where we stand today.\n2. What we recommend and why.\n3. The risk we are choosing, openly.\n\nDemo talking points for: ${topic}. Connect an AI key for points from your real documents.`,
    analyse: `**Key facts (demo)**\nKey themes in your text: ${topic}.\n\n**What to verify**\n- Names, amounts and dates before anything leaves the office.\n- Whether the figures are final or preliminary.\n\nConnect an AI key for a full analysis. This demo deliberately does not invent analysis.`,
  };
  return shape[mode];
}
