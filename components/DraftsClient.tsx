"use client";
import { useEffect, useState } from "react";
import { Landmark, Minimize2, PenLine, TrendingUp, Users } from "lucide-react";
import { api, useApp } from "./AppProvider";

const TONES = [
  { id: "board", label: "Board", Icon: Landmark },
  { id: "investor", label: "Investor", Icon: TrendingUp },
  { id: "internal", label: "Internal", Icon: Users },
  { id: "concise", label: "Concise", Icon: Minimize2 },
];

export function DraftsClient() {
  const { data, reload } = useApp();
  const [text, setText] = useState("");
  const [tone, setTone] = useState("board");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [out, setOut] = useState<{ rewritten: string; source: string; notes: string[]; wordsBefore: number; wordsAfter: number } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`qrpresident_drafts:${data?.user?.id || "guest"}`);
      if (saved) { const j = JSON.parse(saved); setText(j.text || ""); setTone(j.tone || "board"); if (j.out) setOut(j.out); }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.user?.id]);

  useEffect(() => {
    if (!data?.user) return;
    try { localStorage.setItem(`qrpresident_drafts:${data.user.id}`, JSON.stringify({ text, tone, out })); } catch {}
  }, [text, tone, out, data?.user]);

  const run = async () => {
    setBusy(true); setErr("");
    try {
      const r = await api("/api/ai/draft", { method: "POST", body: JSON.stringify({ text, tone }) });
      setOut(r.result); reload();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <main id="main">
      <h1 style={{ color: "var(--accent2)", marginTop: 0 }}>Drafts</h1>
      <p className="hint">Paste your own draft — a memo, remarks, a Board note — and get it back polished for the room it’s going to. Same facts, names and numbers; nothing invented. For your own words only. Auto-saved on this device; switching tabs won’t lose it.</p>
      <div role="radiogroup" aria-label="Tone" style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
        {TONES.map((t) => { const Icon = t.Icon; return <button key={t.id} type="button" role="radio" aria-checked={tone === t.id} className={`btn small ${tone === t.id ? "primary" : "ghost"}`} onClick={() => setTone(t.id)}><Icon size={16} />{t.label}</button>; })}
      </div>
      <label className="field"><span>Your draft</span>
        <textarea className="inp" rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your draft here…" />
      </label>
      {err && <p className="errbox" role="alert">{err}</p>}
      <button type="button" className="btn primary" disabled={busy || text.trim().length < 30} onClick={run}><PenLine size={18} /> {busy ? "Polishing…" : "Polish draft"}</button>
      <span className="hint" style={{ marginLeft: 12 }}>{data?.user ? `${data.user.draftUsesCount} polished today` : ""}</span>

      {out && (
        <section className="card" style={{ marginTop: 20 }} aria-label="Polished draft">
          <p><span className="tag">{out.source === "live" ? "Polished by your connected AI" : "Demo polisher — connect an AI key"}</span> <span className="hint">{out.wordsBefore} → {out.wordsAfter} words</span></p>
          <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{out.rewritten}</div>
          {out.notes.length > 0 && <ul className="hint">{out.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            <button type="button" className="btn ghost small" onClick={() => navigator.clipboard?.writeText(out.rewritten)}>Copy</button>
            <button type="button" className="btn ghost small" onClick={() => { setText(out.rewritten); setOut(null); }}>Edit again</button>
          </div>
        </section>
      )}
    </main>
  );
}
