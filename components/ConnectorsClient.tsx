"use client";
import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, Cpu, FolderOpen, KeyRound, ListChecks, Mail, Plug, RefreshCw, UserRound, Users } from "lucide-react";

const API_ICONS: Record<string, typeof Mail> = {
  "Outlook Mail": Mail, Calendar: CalendarDays, "OneDrive & SharePoint Files": FolderOpen,
  "Microsoft To Do / Planner tasks": ListChecks, "Teams (profile)": Users, "Account (who you are)": UserRound,
  "NVIDIA NIM (default)": Cpu, "OpenAI-compatible / Azure OpenAI": Cpu,
};
import { api, useApp } from "./AppProvider";
import { AiSetupModal } from "./AiSetupModal";
import { MicrosoftSetupModal } from "./MicrosoftSetupModal";
import { AI_PROVIDER, MICROSOFT_PROVIDER } from "@/lib/providers";

export function ConnectorsClient() {
  const { data, reload } = useApp();
  const [msOpen, setMsOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [msDetails, setMsDetails] = useState(true);
  const [aiDetails, setAiDetails] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [appError, setAppError] = useState("");
  const user = data?.user;
  const cfg = data?.config;
  const redirectUri = `${cfg?.appUrl || (typeof window !== "undefined" ? window.location.origin : "")}/api/auth/microsoft/callback`;

  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("appError");
    if (e) setAppError(e);
  }, []);

  const sync = async () => {
    setBusy(true); setMsg("");
    try { await api("/api/connectors/sync", { method: "POST", body: "{}" }); setMsg("Synced live from Microsoft 365 — see Today → Office."); reload(); }
    catch (e: any) { setMsg(e.message); } finally { setBusy(false); }
  };
  const disconnect = async () => {
    await fetch("/api/connectors/disconnect", { method: "POST" });
    reload();
  };

  return (
    <main id="main">
      <h1 style={{ color: "var(--accent2)", marginTop: 0 }}>Connectors</h1>
      <p className="hint">Microsoft 365 and your AI API key — that’s the whole stack. No Google services are used anywhere in this app.</p>
      {appError && (
        <div className="errbox" role="alert">
          <strong>Microsoft sign-in problem:</strong> {appError.includes("microsoft-not-configured") ? "The Microsoft app isn’t registered yet — run the 5-step setup below." : appError}
          {" "}Check the Redirect URI matches exactly, the secret hasn’t expired, and admin consent is granted if QuadReal IT requires it.
        </div>
      )}
      {msg && <p className="okbox" role="status" style={{ marginTop: 12 }}>{msg}</p>}

      <details open={msDetails} onToggle={(e) => setMsDetails((e.target as HTMLDetailsElement).open)} className="card" style={{ marginTop: 16 }}>
        <summary style={{ cursor: "pointer", fontWeight: 800, fontSize: 19, color: "var(--accent2)", minHeight: 44, display: "flex", alignItems: "center", gap: 10 }}>
          <Plug size={20} /> {MICROSOFT_PROVIDER.name}
          {user?.microsoftConnected && <span className="tag ok"><CheckCircle2 size={14} /> Connected</span>}
          {!cfg?.microsoftConfigured && <span className="tag warn">Setup needed</span>}
        </summary>
        <p className="hint">{MICROSOFT_PROVIDER.blurb}</p>
        <p className="hint"><strong>Auth:</strong> {MICROSOFT_PROVIDER.auth}</p>
        <ul style={{ display: "grid", gap: 8 }}>
          {MICROSOFT_PROVIDER.apis.map((a) => { const Icon = API_ICONS[a.name] || Plug; return (
            <li key={a.name} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}><span aria-hidden style={{ color: "var(--accent)", background: "rgba(91,140,255,.14)", border: "1px solid rgba(140,170,255,.28)", borderRadius: 12, padding: 8, display: "inline-flex" }}><Icon size={18} /></span><span><strong>{a.name}</strong> <span className="tag">{a.scope}</span><div className="hint">{a.blurb}</div></span></li>
          ); })}
        </ul>
        <label className="field"><span>Redirect URI (paste into Entra → Authentication → Web)</span>
          <input className="inp" readOnly value={redirectUri} onFocus={(e) => e.currentTarget.select()} autoCapitalize="off" autoCorrect="off" />
        </label>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {cfg?.microsoftConfigured
            ? <a className="btn primary" href="/api/auth/microsoft">Continue with Microsoft</a>
            : <button type="button" className="btn primary" onClick={() => setMsOpen(true)}>Set up Microsoft 365 (5 steps)</button>}
          {cfg?.microsoftConfigured && <button type="button" className="btn ghost" onClick={() => setMsOpen(true)}>Change Entra app keys</button>}
          {user?.microsoftConnected && !user?.isDemo && <button type="button" className="btn ghost" disabled={busy} onClick={sync}><RefreshCw size={16} /> {busy ? "Syncing…" : "Sync now"}</button>}
          {user?.microsoftConnected && !user?.isDemo && <button type="button" className="btn ghost" onClick={disconnect}>Disconnect Microsoft 365</button>}
        </div>
        {user?.microsoftConnected && <p className="hint">Connected account: <strong>{user.microsoftEmail}</strong></p>}
        {!user?.microsoftConnected && <p className="hint">After saving the Entra keys in the wizard, tap “Continue with Microsoft” to sign in.</p>}
      </details>

      <details open={aiDetails} onToggle={(e) => setAiDetails((e.target as HTMLDetailsElement).open)} className="card" style={{ marginTop: 16 }}>
        <summary style={{ cursor: "pointer", fontWeight: 800, fontSize: 19, color: "var(--accent2)", minHeight: 44, display: "flex", alignItems: "center", gap: 10 }}>
          <KeyRound size={20} /> {AI_PROVIDER.name}
          {cfg?.aiConfigured && <span className="tag ok"><CheckCircle2 size={14} /> Connected</span>}
        </summary>
        <p className="hint">{AI_PROVIDER.blurb}</p>
        <ul style={{ display: "grid", gap: 8 }}>
          {AI_PROVIDER.apis.map((a) => { const Icon = API_ICONS[a.name] || Cpu; return <li key={a.name} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}><span aria-hidden style={{ color: "var(--accent)", background: "rgba(91,140,255,.14)", border: "1px solid rgba(140,170,255,.28)", borderRadius: 12, padding: 8, display: "inline-flex" }}><Icon size={18} /></span><span><strong>{a.name}</strong> <span className="tag">{a.scope}</span><div className="hint">{a.blurb}</div></span></li>; })}
        </ul>
        {cfg?.aiConfigured ? <p className="hint">Active: <strong>{cfg.aiProviderLabel}</strong>{cfg.aiModel ? ` · ${cfg.aiModel}` : ""} · source: {cfg.aiKeySource}</p> : <p className="hint">No key connected yet — Ask and Drafts run in clearly-labelled demo mode until you add one.</p>}
        <button type="button" className="btn primary" onClick={() => setAiOpen(true)}>{cfg?.aiConfigured ? "Change AI key" : "Connect AI key (3 steps)"}</button>
      </details>

      <section className="card" style={{ marginTop: 16 }}>
        <h2 style={{ marginTop: 0, fontSize: 18 }}>Roadmap</h2>
        <p className="hint">Coming next, in order: live file-content search (SharePoint content into Ask), Teams channel messages, and sending/polishing directly into Outlook drafts. Everything stays Microsoft 365 — no other providers.</p>
      </section>

      <MicrosoftSetupModal open={msOpen} onClose={() => setMsOpen(false)} onDone={() => reload()} redirectUri={redirectUri} />
      <AiSetupModal open={aiOpen} onClose={() => setAiOpen(false)} onDone={() => reload()} />
    </main>
  );
}
