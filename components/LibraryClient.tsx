"use client";
import { useMemo, useState } from "react";
import { Bookmark, FolderOpen, Search, Trash2 } from "lucide-react";
import { useApp } from "./AppProvider";
import { Markdown } from "./Markdown";
import { Tabs, TabPanel } from "./Tabs";

export function LibraryClient() {
  const { data, reload } = useApp();
  const [tab, setTab] = useState("briefings");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const briefings = useMemo(() => (data?.briefings || []).filter((b) => !q || (b.question + b.answer).toLowerCase().includes(q.toLowerCase())), [data, q]);
  const files = data?.connectors?.files || [];

  const del = async (id: string) => {
    await fetch("/api/library", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
    reload();
  };

  return (
    <main id="main">
      <h1 style={{ color: "var(--accent2)", marginTop: 0 }}>Library</h1>
      <Tabs label="Library" value={tab} onChange={setTab} tabs={[{ id: "briefings", label: "Saved briefings", icon: <Bookmark size={16} /> }, { id: "files", label: "Office files", icon: <FolderOpen size={16} /> }]} />
      <label className="field"><span>Search saved briefings</span>
        <span style={{ position: "relative", display: "block" }}><Search size={18} style={{ position: "absolute", left: 12, top: 14, color: "var(--mut)" }} />
        <input className="inp" style={{ paddingLeft: 40 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions and answers…" /></span>
      </label>

      <TabPanel id="briefings" active={tab === "briefings"} label="Saved briefings">
        {briefings.length === 0 ? <p className="hint">Nothing saved yet. Ask for a brief and it lands here.</p> : (
          <div style={{ display: "grid", gap: 12 }}>
            {briefings.map((b) => (
              <article key={b.id} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                  <button type="button" onClick={() => setOpenId(openId === b.id ? null : b.id)} aria-expanded={openId === b.id} style={{ background: "none", border: 0, textAlign: "left", padding: 0, fontWeight: 800, fontSize: 16, color: "var(--accent2)", minHeight: 44 }}>
                    {b.question} <span className="hint" style={{ fontWeight: 400 }}>· {new Date(b.createdAt).toLocaleString()}</span>
                  </button>
                  <button type="button" className="btn ghost small" onClick={() => del(b.id)} aria-label={`Delete: ${b.question}`}><Trash2 size={16} /></button>
                </div>
                {openId === b.id && <div style={{ marginTop: 10 }}><Markdown>{b.answer}</Markdown></div>}
              </article>
            ))}
          </div>
        )}
      </TabPanel>

      <TabPanel id="files" active={tab === "files"} label="Office files">
        {files.length === 0 ? <p className="hint">No files synced. Connect Microsoft 365 and tap Sync on Today → Office.</p> : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
            {files.map((f, i) => <li key={i} className="card" style={{ padding: 16 }}><strong>{f.title}</strong>{f.meta && <div className="hint">{f.meta}</div>}{f.href && <a href={f.href} target="_blank" rel="noreferrer">Open in Microsoft 365</a>}</li>)}
          </ul>
        )}
      </TabPanel>
    </main>
  );
}
