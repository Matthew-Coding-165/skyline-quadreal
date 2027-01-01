"use client";
import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { api, useApp } from "./AppProvider";
import { addDaysKey, prettyDate, todayKey } from "@/lib/format";
import type { Task } from "@/lib/types";

const STATUS: { id: Task["status"]; label: string }[] = [
  { id: "todo", label: "To decide" },
  { id: "doing", label: "In progress" },
  { id: "done", label: "Decided" },
];

export function PlannerClient() {
  const { data, reload } = useApp();
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [dueDate, setDueDate] = useState(todayKey());
  const [err, setErr] = useState("");
  const today = todayKey();
  const days = Array.from({ length: 7 }, (_, i) => addDaysKey(today, i));
  const tasks = data?.tasks || [];
  const undated = tasks.filter((t) => !t.dueDate);

  const add = async () => {
    setErr("");
    try { await api("/api/tasks", { method: "POST", body: JSON.stringify({ title, detail, dueDate }) }); setTitle(""); setDetail(""); reload(); }
    catch (e: any) { setErr(e.message); }
  };
  const patch = async (id: string, body: any) => { await fetch(`/api/tasks/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); reload(); };

  const Row = ({ t }: { t: Task }) => (
    <li style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 10, background: "rgba(255,255,255,.05)", marginBottom: 8 }}>
      <p style={{ margin: "0 0 4px", fontWeight: 700, fontSize: 14, textDecoration: t.status === "done" ? "line-through" : undefined, color: "var(--mut)" }}>{t.title}</p>
      {t.detail && <p className="hint" style={{ margin: "0 0 8px" }}>{t.detail}</p>}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        <label className="hint" style={{ display: "flex", gap: 4, alignItems: "center" }}>Status
          <select aria-label={`Status for ${t.title}`} value={t.status} onChange={(e) => patch(t.id, { status: e.target.value })} style={{ padding: "6px 8px", borderRadius: 8, border: "1px solid var(--line)" }}>
            {STATUS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>
        <button type="button" className="btn ghost small" onClick={() => patch(t.id, { status: "done" })} aria-label={`Mark decided: ${t.title}`}><Check size={15} /> Decided</button>
        <button type="button" className="btn ghost small" onClick={async () => { await fetch(`/api/tasks/${t.id}`, { method: "DELETE" }); reload(); }} aria-label={`Delete: ${t.title}`}><Trash2 size={15} /></button>
      </div>
    </li>
  );

  return (
    <main id="main">
      <h1 style={{ color: "var(--accent2)", marginTop: 0 }}>Decisions</h1>
      <p className="hint">Your week of decisions in seven columns, plus an undated inbox. “Decided” replaces “done” — nothing is closed until you say so.</p>
      <section className="card" aria-labelledby="add-h" style={{ marginBottom: 18 }}>
        <h2 id="add-h" style={{ marginTop: 0, fontSize: 18 }}>Add a decision</h2>
        {err && <p className="errbox" role="alert">{err}</p>}
        <label className="field"><span>Decision</span><input className="inp" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Approve the Q3 capital plan" onKeyDown={(e) => { if (e.key === "Enter" && title.trim()) add(); }} /></label>
        <label className="field"><span>Detail (optional)</span><input className="inp" value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Owner, background, what’s needed…" /></label>
        <label className="field"><span>Due date</span><input className="inp" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></label>
        <button type="button" className="btn primary" disabled={!title.trim()} onClick={add}><Plus size={17} /> Add to week</button>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 14, alignItems: "start" }}>
        {days.map((d) => (
          <section key={d} className="card" style={{ padding: 14 }} aria-label={prettyDate(d)}>
            <h3 style={{ margin: "0 0 10px", color: "var(--accent2)", fontSize: 15 }}>{prettyDate(d)}{d === today ? " · today" : ""}</h3>
            {tasks.filter((t) => t.dueDate === d).length === 0 ? <p className="hint">Clear</p> : <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{tasks.filter((t) => t.dueDate === d).map((t) => <Row key={t.id} t={t} />)}</ul>}
          </section>
        ))}
      </div>
      <section className="card" style={{ marginTop: 16, padding: 14 }} aria-label="Undated inbox">
        <h3 style={{ margin: "0 0 10px" }}>Undated inbox</h3>
        {undated.length === 0 ? <p className="hint">Empty — everything has a date.</p> : <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{undated.map((t) => <Row key={t.id} t={t} />)}</ul>}
      </section>
    </main>
  );
}
