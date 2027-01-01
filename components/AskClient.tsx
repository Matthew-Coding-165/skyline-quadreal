"use client";
import { useEffect, useState } from "react";
import { FileText, ListOrdered, MessagesSquare, ScanSearch, Sparkles } from "lucide-react";
import { api, useApp } from "./AppProvider";
import { Markdown } from "./Markdown";
import type { AskMode } from "@/lib/types";

const MODES: { id: AskMode; label: string; hint: string; Icon: typeof FileText }[] = [
  { id: "brief", label: "Brief me", hint: "One-page exec brief: situation, recommendation, risks, next decision.", Icon: FileText },
  { id: "steps", label: "Steps & owners", hint: "Ordered next steps with the first action.", Icon: ListOrdered },
  { id: "talking", label: "Talking points", hint: "Lines you can say out loud, plus the likely challenge.", Icon: MessagesSquare },
  { id: "analyse", label: "Analyse text", hint: "Paste a memo/email: facts, exposure, questions to ask.", Icon: ScanSearch },
];
const STARTERS = ["Brief me on the Harbourfront refinancing decision", "Draft talking points for Investor Day opening remarks", "What should I decide at Investment Committee this week?", "Analyse this memo: paste findings, exposure and risks"];

export function AskClient() {
  const { data, reload } = useApp();
  const [q, setQ] = useState("");
  const [mode, setMode] = useState<AskMode>("brief");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<{ answer: string; source: string } | null>(null);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("q");
    if (fromUrl) setQ(fromUrl);
  }, []);

  const run = async () => {
    setBusy(true); setErr(""); setResult(null);
    try {
      const r = await api("/api/ai/ask", { method: "POST", body: JSON.stringify({ question: q, mode }) });
      setResult(r.result); reload();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <main id="main">
      <h1 style={{ color: "var(--accent2)", marginTop: 0 }}>Ask</h1>
      <p className="hint">Your words run the show: ask for a length, format or “just the risks” and the brief follows your instruction. With Microsoft 365 connected, recent mail/calendar/files are included as context. Saved to Library.</p>
      <div role="radiogroup" aria-label="Mode" style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "14px 0" }}>
        {MODES.map((m) => { const Icon = m.Icon; return (
          <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} className={`btn small ${mode === m.id ? "primary" : "ghost"}`} onClick={() => setMode(m.id)}><Icon size={16} />{m.label}</button>
        ); })}
      </div>
      <p className="hint">{MODES.find((m) => m.id === mode)?.hint}</p>
      <label className="field"><span>Ask anything — a decision, a deal, a person, a document</span>
        <textarea className="inp" rows={5} value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Brief me on the Lisbon closing risks before I sign…" />
      </label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {STARTERS.map((s) => <button key={s} type="button" className="btn ghost small" onClick={() => setQ(s)}>{s}</button>)}
      </div>
      {err && <p className="errbox" role="alert">{err}</p>}
      <button type="button" className="btn primary" disabled={busy || q.trim().length < 3} onClick={run}><Sparkles size={18} /> {busy ? "Preparing your brief…" : "Get brief"}</button>
      <span className="hint" style={{ marginLeft: 12 }}>{data?.user ? `${data.user.aiUsesCount} used today` : ""}</span>

      {result && (
        <section className="card" style={{ marginTop: 20 }} aria-label="Result">
          <p><span className="tag">{result.source === "live" ? "From your connected AI" : "Demo answer — connect an AI key for live briefs"}</span></p>
          <Markdown>{result.answer}</Markdown>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button type="button" className="btn ghost small" onClick={() => { navigator.clipboard?.writeText(result.answer); }}>Copy</button>
            <a className="btn ghost small" href="/app/library">Open in Library</a>
          </div>
        </section>
      )}
      {busy && <p className="hint" role="status">Working… you can switch tabs; the brief saves to Library when ready is not guaranteed if you close the page — stay on this tab for the answer.</p>}
    </main>
  );
}
