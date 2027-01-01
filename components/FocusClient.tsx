"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { api, useApp } from "./AppProvider";
import { fmtDuration } from "@/lib/format";

const PRESETS = [15, 25, 45, 90];

export function FocusClient() {
  const { data, reload } = useApp();
  const [planned, setPlanned] = useState(25);
  const [label, setLabel] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => { setSecondsLeft(planned * 60); setRunning(false); setDone(false); }, [planned]);
  useEffect(() => {
    if (!running) return;
    interval.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) { setRunning(false); setDone(true); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => { if (interval.current) clearInterval(interval.current); };
  }, [running]);

  const elapsed = planned * 60 - secondsLeft;
  const save = async (completed: boolean) => {
    try { await api("/api/focus", { method: "POST", body: JSON.stringify({ plannedMinutes: planned, actualSeconds: elapsed, label, completed }) }); reload(); } catch {}
  };
  const finish = async () => { setRunning(false); await save(done || secondsLeft === 0); };

  return (
    <main id="main">
      <h1 style={{ color: "var(--accent2)", marginTop: 0 }}>Focus</h1>
      <p className="hint">Protected thinking time. Pick a block, name what it’s for, and work one thing. No streaks, no shame — just the block.</p>
      <section className="card" style={{ textAlign: "center", maxWidth: 620, margin: "0 auto" }}>
        <p style={{ fontSize: 64, fontWeight: 800, margin: "8px 0", color: "var(--accent2)", fontVariantNumeric: "tabular-nums" }} aria-live="off">{fmtDuration(secondsLeft)}</p>
        <div role="radiogroup" aria-label="Block length" style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 14 }}>
          {PRESETS.map((m) => <button key={m} type="button" role="radio" aria-checked={planned === m} className={`btn small ${planned === m ? "primary" : "ghost"}`} onClick={() => setPlanned(m)}>{m} min</button>)}
        </div>
        <label className="field" style={{ textAlign: "left" }}><span>What is this block for?</span>
          <input className="inp" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Read the Board pack cover to cover" />
        </label>
        {done && <p className="okbox" role="status">Block complete. Log it, then reset for the next one.</p>}
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button type="button" className="btn primary" onClick={() => { if (secondsLeft === 0) { setSecondsLeft(planned * 60); setDone(false); } setRunning(!running); }}>{running ? <><Pause size={18} /> Pause</> : <><Play size={18} /> {elapsed > 0 ? "Resume" : "Start"}</>}</button>
          <button type="button" className="btn ghost" onClick={() => { setRunning(false); setSecondsLeft(planned * 60); setDone(false); }}><RotateCcw size={17} /> Reset</button>
          <button type="button" className="btn ghost" disabled={elapsed === 0} onClick={finish}>Log session</button>
        </div>
      </section>
      <section className="card" style={{ marginTop: 16 }} aria-label="Session log">
        <h2 style={{ marginTop: 0, fontSize: 18 }}>Session log</h2>
        {(data?.focusSessions || []).length === 0 ? <p className="hint">No sessions yet.</p> : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {(data?.focusSessions || []).map((f) => (
              <li key={f.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
                <span><strong>{f.label || "Focus block"}</strong> <span className="hint">· {f.completed ? "completed" : "partial"}</span></span>
                <span className="hint">{fmtDuration(f.actualSeconds)} / {f.plannedMinutes} min · {new Date(f.createdAt).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
