"use client";
import { useState } from "react";
import { CheckCircle2, Circle, KeyRound, Mail } from "lucide-react";
import { useApp } from "./AppProvider";
import { AiSetupModal } from "./AiSetupModal";
import { MicrosoftSetupModal } from "./MicrosoftSetupModal";
import { BrandLogo } from "./BrandLogo";

/** a real account sees nothing until Microsoft 365 AND an AI key are connected. */
export function ConnectGate() {
  const { data, reload } = useApp();
  const [msOpen, setMsOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [help, setHelp] = useState(false);
  const user = data?.user;
  const cfg = data?.config;
  const msDone = Boolean(user?.microsoftConnected);
  const aiDone = Boolean(cfg?.aiConfigured);
  const doneCount = (msDone ? 1 : 0) + (aiDone ? 1 : 0);
  const redirectUri = `${cfg?.appUrl || (typeof window !== "undefined" ? window.location.origin : "")}/api/auth/microsoft/callback`;
  const next = !msDone ? "ms" : "ai";

  return (
    <main id="main" style={{ maxWidth: 760, margin: "0 auto", padding: "36px 18px 64px" }}>
      <BrandLogo />
      <h1 style={{ fontSize: 34, color: "var(--accent2)", margin: "22px 0 8px" }}>Connect two things. Then you’re in.</h1>
      <p style={{ fontSize: 17, lineHeight: 1.6, color: "var(--mut)" }}>
        {user?.name ? `${user.name.split(" ")[0]}, this` : "This"} private workspace needs your <strong>Microsoft 365</strong> and your <strong>AI API key</strong> before briefings can use your real mail, calendar and files. Nothing is shown until both are connected.
      </p>
      <p><span className="tag">{doneCount} of 2 connected</span>{cfg && !cfg.microsoftConfigured && <span className="tag warn" style={{ marginLeft: 8 }}>Microsoft app not registered yet — use “Set up Microsoft 365”</span>}</p>

      <section className="card" style={{ marginTop: 18, borderColor: next === "ms" ? "var(--accent)" : undefined, borderWidth: next === "ms" ? 3 : 1 }} aria-labelledby="gate-ms">
        <h2 id="gate-ms" style={{ marginTop: 0, display: "flex", gap: 10, alignItems: "center" }}>
          {msDone ? <CheckCircle2 color="var(--ok)" /> : <Circle />} 1 · Microsoft 365 — Outlook, Calendar, OneDrive/SharePoint, Teams, Tasks
        </h2>
        <p className="hint">{msDone ? `Connected as ${user?.microsoftEmail}. Read-only.` : "Sign in with your own Microsoft account — personal account recommended (no employer approval). First time? The 5-step wizard registers the app for you."}</p>
        {!msDone && (
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {cfg?.microsoftConfigured
              ? <a className="btn primary" href="/api/auth/microsoft"><Mail size={18} /> Continue with Microsoft</a>
              : <button type="button" className="btn primary" onClick={() => setMsOpen(true)}><Mail size={18} /> Set up Microsoft 365</button>}
            {cfg?.microsoftConfigured && <button type="button" className="btn ghost" onClick={() => setMsOpen(true)}>Re-register / change app</button>}
          </div>
        )}
      </section>

      <section className="card" style={{ marginTop: 16, borderColor: next === "ai" ? "var(--accent)" : undefined, borderWidth: next === "ai" ? 3 : 1 }} aria-labelledby="gate-ai">
        <h2 id="gate-ai" style={{ marginTop: 0, display: "flex", gap: 10, alignItems: "center" }}>
          {aiDone ? <CheckCircle2 color="var(--ok)" /> : <Circle />} 2 · AI brain — your API key
        </h2>
        <p className="hint">{aiDone ? `Connected (${cfg?.aiProviderLabel}${cfg?.aiModel ? " · " + cfg.aiModel : ""}).` : "Paste a key (NVIDIA NIM free key is the default, or any OpenAI-compatible/Azure endpoint). Tested live before saving."}</p>
        {!aiDone && <button type="button" className="btn primary" onClick={() => setAiOpen(true)}><KeyRound size={18} /> Connect AI brain</button>}
        {aiDone && <button type="button" className="btn ghost small" onClick={() => setAiOpen(true)}>Change AI key</button>}
      </section>

      {msDone && aiDone && <p className="okbox" role="status" style={{ marginTop: 16 }}>Both connected — <a href="/app">open Today</a> or tap “Check again”.</p>}

      <div style={{ marginTop: 18, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="button" className="btn ghost" onClick={() => reload()}>Check again</button>
        <button type="button" className="btn ghost" onClick={() => setHelp(!help)} aria-expanded={help}>Stuck connecting?</button>
      </div>
      {help && (
        <div className="card" style={{ marginTop: 14 }} role="region" aria-label="Connection help">
          <h3 style={{ marginTop: 0 }}>Plain-words fixes</h3>
          <ul style={{ lineHeight: 1.7 }}>
            <li><strong>“redirect_uri_mismatch”:</strong> the Redirect URI in Entra must exactly match this app’s address shown in step 3 of the Microsoft wizard.</li>
            <li><strong>“AADSTS700016 / invalid client”:</strong> re-copy the Application (client) ID and secret Value; secrets expire — make a new one in Certificates &amp; secrets.</li>
            <li><strong>Admin approval needed:</strong> ask QuadReal IT to grant admin consent for Mail.Read, Calendars.Read, Files.Read.All, Tasks.Read in Entra → API permissions.</li>
            <li><strong>AI key rejected:</strong> check the model name and that the key belongs to the provider/endpoint you selected.</li>
            <li>Setup is one-time and can be done on any device; afterwards your phone just taps <strong>Continue with Microsoft</strong>.</li>
          </ul>
        </div>
      )}
      <MicrosoftSetupModal open={msOpen} onClose={() => setMsOpen(false)} onDone={() => reload()} redirectUri={redirectUri} />
      <AiSetupModal open={aiOpen} onClose={() => setAiOpen(false)} onDone={() => reload()} />
    </main>
  );
}
