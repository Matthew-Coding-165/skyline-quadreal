"use client";
import { useState } from "react";
import { Database, KeyRound, Palette, UserRound } from "lucide-react";
import { useApp } from "./AppProvider";
import { AiSetupModal } from "./AiSetupModal";
import { MicrosoftSetupModal } from "./MicrosoftSetupModal";
import { Tabs, TabPanel } from "./Tabs";
import { THEMES, applyTheme, storedTheme, themeById } from "@/lib/themes";
import { AI_DAILY_LIMIT, DRAFT_DAILY_LIMIT } from "@/lib/limits";

export function SettingsClient() {
  const { data, reload } = useApp();
  const [tab, setTab] = useState("you");
  const [name, setName] = useState(data?.user?.name || "");
  const [title, setTitle] = useState(data?.user?.title || "");
  const [theme, setTheme] = useState(() => (typeof window !== "undefined" ? storedTheme() : "midnight"));
  const [aiOpen, setAiOpen] = useState(false);
  const [msOpen, setMsOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const user = data?.user;
  const cfg = data?.config;
  const redirectUri = `${cfg?.appUrl || (typeof window !== "undefined" ? window.location.origin : "")}/api/auth/microsoft/callback`;

  const saveYou = async () => {
    await fetch("/api/me", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, title }) });
    setMsg("Saved."); reload();
  };
  const exportData = async () => {
    const r = await fetch("/api/account/export");
    const j = await r.json();
    const blob = new Blob([JSON.stringify(j, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "quadreal-president-export.json"; a.click(); URL.revokeObjectURL(url);
  };
  const wipe = async () => {
    if (!window.confirm("Delete your account, decisions, briefings and focus sessions on this server? This cannot be undone.")) return;
    await fetch("/api/account/delete", { method: "POST" });
    window.location.href = "/";
  };

  return (
    <main id="main">
      <h1 style={{ color: "var(--accent2)", marginTop: 0 }}>Settings</h1>
      {msg && <p className="okbox" role="status">{msg}</p>}
      <Tabs label="Settings" value={tab} onChange={setTab} tabs={[{ id: "you", label: "You", icon: <UserRound size={16} /> }, { id: "look", label: "Look", icon: <Palette size={16} /> }, { id: "usage", label: "Keys & usage", icon: <KeyRound size={16} /> }, { id: "data", label: "Data", icon: <Database size={16} /> }]} />

      <TabPanel id="you" active={tab === "you"} label="You">
        <div className="card">
          <label className="field"><span>Display name</span><input className="inp" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field"><span>Title</span><input className="inp" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <p className="hint">Account: {user?.email} · Microsoft 365: {user?.microsoftConnected ? user.microsoftEmail : "not connected"}</p>
          <button type="button" className="btn primary" onClick={saveYou}>Save</button>
        </div>
      </TabPanel>

      <TabPanel id="look" active={tab === "look"} label="Look">
        <div className="card">
          <p className="hint">Liquid-glass themes — one tap restyles the whole desk.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }} role="radiogroup" aria-label="Colour theme">
            {THEMES.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={theme === t.id} onClick={() => { setTheme(t.id); applyTheme(t.id); }} className="btn ghost" style={{ borderColor: theme === t.id ? themeById(t.id).accent : undefined, borderWidth: theme === t.id ? 3 : 2 }}>
                <span aria-hidden style={{ width: 18, height: 18, borderRadius: 6, background: t.accent, display: "inline-block" }} /> {t.name}
              </button>
            ))}
          </div>
        </div>
      </TabPanel>

      <TabPanel id="usage" active={tab === "usage"} label="Usage and keys">
        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: 18 }}>Daily usage (internal workspace — no billing)</h2>
          <p>Ask: <strong>{user?.aiUsesCount ?? 0} / {AI_DAILY_LIMIT}</strong> used today</p>
          <p>Drafts polish: <strong>{user?.draftUsesCount ?? 0} / {DRAFT_DAILY_LIMIT}</strong> used today</p>
          <hr style={{ borderColor: "var(--line)" }} />
          <p>Microsoft 365: {cfg?.microsoftConfigured ? <span className="tag ok">App registered</span> : <span className="tag warn">Not registered</span>} {user?.microsoftConnected ? `· signed in as ${user.microsoftEmail}` : "· not signed in"}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
            <button type="button" className="btn ghost small" onClick={() => setMsOpen(true)}>Microsoft 365 setup</button>
            {cfg?.microsoftConfigured && <a className="btn ghost small" href="/api/auth/microsoft">Continue with Microsoft</a>}
          </div>
          <p style={{ marginTop: 18 }}>AI brain: {cfg?.aiConfigured ? <span className="tag ok">Connected</span> : <span className="tag warn">Not connected</span>} {cfg?.aiProviderLabel ? `· ${cfg.aiProviderLabel}${cfg.aiModel ? " · " + cfg.aiModel : ""}` : ""}</p>
          <button type="button" className="btn ghost small" onClick={() => setAiOpen(true)}>Connect / change AI key</button>
          <p className="hint" style={{ marginTop: 14 }}>Keys are stored server-side only. For server deployments, env vars (MICROSOFT_*, NVIDIA_*) work too — see .env.example.</p>
        </div>
      </TabPanel>

      <TabPanel id="data" active={tab === "data"} label="Data">
        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: 18 }}>Your data on this server</h2>
          <p className="hint">Decisions, briefings and focus sessions. Microsoft tokens are never included in exports.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="btn ghost" onClick={exportData}>Export my data (JSON)</button>
            <button type="button" className="btn ghost" onClick={wipe} style={{ color: "var(--err)", borderColor: "#f3b8b3" }}>Delete my account &amp; data</button>
          </div>
        </div>
      </TabPanel>

      <MicrosoftSetupModal open={msOpen} onClose={() => setMsOpen(false)} onDone={() => reload()} redirectUri={redirectUri} />
      <AiSetupModal open={aiOpen} onClose={() => setAiOpen(false)} onDone={() => reload()} />
    </main>
  );
}
