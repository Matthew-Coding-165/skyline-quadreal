"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Building2, CalendarRange, Check, RefreshCw, Zap } from "lucide-react";
import { api, useApp } from "./AppProvider";
import { Tabs, TabPanel } from "./Tabs";
import { MsIcon, fileAppIcon } from "./MsIcon";
import { prettyDate, todayKey } from "@/lib/format";
import type { ConnItem } from "@/lib/types";

function List({ title, icon, items, empty, fileKind = false }: { title: string; icon: React.ReactNode; items: ConnItem[]; empty: string; fileKind?: boolean }) {
  return (
    <section className="card" aria-label={title}>
      <h3 style={{ marginTop: 0, display: "flex", gap: 8, alignItems: "center", color: "var(--accent2)" }}>{icon}{title}</h3>
      {items.length === 0 ? <p className="hint">{empty}</p> : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
          {items.map((it, i) => (
            <li key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", borderBottom: i < items.length - 1 ? "1px solid rgba(255,255,255,.09)" : undefined, paddingBottom: 10 }}>
              {fileKind ? <MsIcon name={fileAppIcon(it.title)} size={30} /> : null}
              <span style={{ flex: 1, minWidth: 0 }}>
                {it.href ? <a href={it.href} target="_blank" rel="noreferrer" style={{ fontWeight: 700, textDecoration: "none" }}>{it.title}</a> : <span style={{ fontWeight: 700 }}>{it.title}</span>}
                {it.meta && <div className="hint">{it.meta}</div>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function DashboardClient() {
  const { data, reload } = useApp();
  const [tab, setTab] = useState("now");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const user = data?.user;
  const tasks = data?.tasks || [];
  const today = todayKey();
  const nowTask = tasks.find((t) => t.status !== "done" && t.dueDate === today) || tasks.find((t) => t.status === "doing") || tasks.find((t) => t.status !== "done");
  const upNext = tasks.filter((t) => t.id !== nowTask?.id && t.status !== "done").slice(0, 5);
  const c = data?.connectors;
  const sync = async () => {
    setBusy(true); setErr("");
    try { await api("/api/connectors/sync", { method: "POST", body: "{}" }); await reload(); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <main id="main">
      <p className="tag">President · QuadReal Property Group</p>
      <h1 style={{ margin: "10px 0 4px", color: "var(--accent2)", fontSize: 30 }}>
        {user?.isDemo ? "Sample preview." : `Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, ${user?.name?.split(" ")[0] || "President"}.`}
      </h1>
      <p className="hint" style={{ marginTop: 0 }}>One clear next decision, then everything else. <Link href="/app/ask">Ask for a brief</Link> built on your Microsoft 365 context.</p>
      {err && <p className="errbox" role="alert">{err}</p>}

      <Tabs label="Today views" value={tab} onChange={setTab} tabs={[{ id: "now", label: "Now", icon: <Zap size={16} /> }, { id: "office", label: "Office · Microsoft 365", icon: <Building2 size={16} /> }]} />

      <TabPanel id="now" active={tab === "now"} label="Now">
        {nowTask ? (
          <section className="card" style={{ borderColor: "var(--accent)", borderWidth: 3 }} aria-labelledby="now-h">
            <p className="tag">Now — one next decision</p>
            <h2 id="now-h" style={{ margin: "10px 0 6px", fontSize: 24 }}>{nowTask.title}</h2>
            {nowTask.detail && <p style={{ lineHeight: 1.6, color: "var(--mut)" }}>{nowTask.detail}</p>}
            <p className="hint">Due {prettyDate(nowTask.dueDate)} · Status: {nowTask.status === "doing" ? "In progress" : "To decide"}</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link className="btn primary" href={`/app/ask?q=${encodeURIComponent("Brief me on: " + nowTask.title)}`}>Brief me on this <ArrowRight size={17} /></Link>
              <Link className="btn ghost" href="/app/decisions"><CalendarRange size={17} /> Decisions</Link>
              <button type="button" className="btn ghost" onClick={async () => { await fetch(`/api/tasks/${nowTask.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: "done" }) }); reload(); }}><Check size={17} /> Decided</button>
            </div>
          </section>
        ) : (
          <section className="card"><h2 style={{ marginTop: 0 }}>Nothing pressing</h2><p className="hint">Add a decision in <Link href="/app/decisions">Decisions</Link>, or sync Microsoft 365 to pull in your calendar.</p></section>
        )}
        {upNext.length > 0 && (
          <section className="card" style={{ marginTop: 16 }} aria-labelledby="upnext-h">
            <h2 id="upnext-h" style={{ marginTop: 0, fontSize: 19 }}>Up next</h2>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
              {upNext.map((t) => <li key={t.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, borderBottom: "1px solid var(--line)", paddingBottom: 8 }}><span style={{ fontWeight: 700 }}>{t.title}</span><span className="hint">{prettyDate(t.dueDate)}</span></li>)}
            </ul>
          </section>
        )}
      </TabPanel>

      <TabPanel id="office" active={tab === "office"} label="Office">
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
          <p className="hint" style={{ margin: 0 }}>
            {user?.isDemo ? "Sample Office data — clearly labelled, not connected." : c?.live ? `Live from Microsoft 365 · synced ${c.syncedAt ? new Date(c.syncedAt).toLocaleString() : ""}` : "Connected — tap Sync to pull live Outlook, Calendar, OneDrive and Tasks."}
          </p>
          {!user?.isDemo && <button type="button" className="btn ghost small" disabled={busy} onClick={sync}><RefreshCw size={16} /> {busy ? "Syncing…" : "Sync Microsoft 365"}</button>}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
          <List title="Outlook — recent mail" icon={<MsIcon name="outlook" size={26} />} items={c?.mail || []} empty="No mail synced yet." />
          <List title="Calendar — next 7 days" icon={<MsIcon name="calendar" size={26} />} items={c?.calendar || []} empty="No events synced yet." />
          <List title="OneDrive / SharePoint — recent files" icon={<MsIcon name="onedrive" size={26} />} items={c?.files || []} empty="No files synced yet." fileKind />
        </div>
      </TabPanel>
    </main>
  );
}
