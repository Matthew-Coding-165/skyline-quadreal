"use client";
import { useState } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import { api, useApp } from "./AppProvider";
import { MsIcon, fileAppIcon, type MsApp } from "./MsIcon";

export type OfficeKind = "mail" | "calendar" | "files" | "todo";

const META: Record<OfficeKind, { app: MsApp; title: string; blurb: string; openLabel: string; href: string; empty: string }> = {
  mail: { app: "outlook", title: "Outlook Mail", blurb: "Recent inbox from Microsoft Graph. Unread items are flagged.", openLabel: "Open Outlook", href: "https://outlook.office.com/mail/", empty: "No mail synced yet. Connect Microsoft 365, then tap Sync." },
  calendar: { app: "calendar", title: "Calendar", blurb: "Your next 7 days from Outlook Calendar.", openLabel: "Open Calendar", href: "https://outlook.office.com/calendar/", empty: "No events in the next 7 days — or nothing synced yet." },
  files: { app: "onedrive", title: "OneDrive & SharePoint Files", blurb: "Recent documents across OneDrive and SharePoint. Word, Excel and PowerPoint files carry their app icons.", openLabel: "Open OneDrive", href: "https://onedrive.live.com/", empty: "No files synced yet. Connect Microsoft 365, then tap Sync." },
  todo: { app: "todo", title: "Microsoft To Do", blurb: "Your first To Do list, synced from Microsoft Graph. Decisions you create live in Decisions; this is your Microsoft list as-is.", openLabel: "Open To Do", href: "https://to-do.office.com/", empty: "No To Do items synced. Connect Microsoft 365, then tap Sync." },
};

export function OfficeClient({ kind }: { kind: OfficeKind }) {
  const { data, reload } = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const meta = META[kind];
  const user = data?.user;
  const items = (kind === "todo" ? data?.connectors?.tasks : data?.connectors?.[kind]) || [];

  const sync = async () => {
    setBusy(true); setErr("");
    try { await api("/api/connectors/sync", { method: "POST", body: "{}" }); await reload(); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <main id="main">
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <MsIcon name={meta.app} size={52} />
        <div style={{ minWidth: 220, flex: 1 }}>
          <h1 style={{ margin: "0 0 4px", fontSize: 30 }}>{meta.title}</h1>
          <p className="hint" style={{ margin: 0 }}>{meta.blurb}</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {!user?.isDemo && <button type="button" className="btn ghost small" disabled={busy} onClick={sync}><RefreshCw size={16} /> {busy ? "Syncing…" : "Sync"}</button>}
          <a className="btn primary small" href={meta.href} target="_blank" rel="noreferrer"><ExternalLink size={15} /> {meta.openLabel}</a>
        </div>
      </div>
      <p className="hint" style={{ marginTop: 12 }}>
        {user?.isDemo ? "Sample preview — not connected. These items are illustrative." : data?.connectors?.live ? `Live from Microsoft 365 · synced ${data.connectors.syncedAt ? new Date(data.connectors.syncedAt).toLocaleString() : ""}` : "Connected — tap Sync to pull live data."}
      </p>
      {err && <p className="errbox" role="alert">{err}</p>}
      {items.length === 0 ? (
        <section className="card"><p className="hint" style={{ margin: 0 }}>{meta.empty}</p></section>
      ) : (
        <ul style={{ listStyle: "none", margin: "16px 0 0", padding: 0, display: "grid", gap: 10 }}>
          {items.map((it, i) => (
            <li key={i} className="card" style={{ padding: 16, display: "flex", gap: 14, alignItems: "center" }}>
              <MsIcon name={kind === "files" ? fileAppIcon(it.title) : meta.app} size={38} />
              <span style={{ flex: 1, minWidth: 0 }}>
                {it.href ? <a href={it.href} target="_blank" rel="noreferrer" style={{ fontWeight: 750, textDecoration: "none", color: "#fff" }}>{it.title}</a> : <strong style={{ color: "#fff" }}>{it.title}</strong>}
                {it.meta && <span className="hint" style={{ display: "block" }}>{it.meta}</span>}
              </span>
              {it.href && <a href={it.href} target="_blank" rel="noreferrer" aria-label={`Open: ${it.title}`} style={{ display: "inline-flex" }}><ExternalLink size={17} /></a>}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
