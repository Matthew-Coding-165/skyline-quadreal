"use client";
import { useState } from "react";
import { Modal } from "./Modal";
import { api } from "./AppProvider";

const STEPS = [
  { title: "Open the Microsoft Entra admin center", body: "Go to entra.microsoft.com and sign in with a QuadReal admin or developer account. Left menu → Identity → Applications → App registrations.", cta: "Open Entra admin center", url: "https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade" },
  { title: "Register the app", body: "New registration → Name: QuadReal President AI → Supported account types: “Accounts in any organizational directory and personal Microsoft accounts” (or single tenant for QuadReal only) → Register. No client secret in this step.", cta: null, url: null },
  { title: "Add the sign-in redirect address", body: "Your app → Authentication → Add a platform → Web → paste the exact redirect URI below into “Redirect URIs” → Configure. Implicit grant: leave both boxes unticked.", cta: null, url: null },
  { title: "Add the Microsoft 365 permissions", body: "API permissions → Add a permission → Microsoft Graph → Delegated permissions → tick: User.Read, Mail.Read, Calendars.Read, Files.Read.All, Tasks.Read, Team.ReadBasic.All. (Sign-in also asks for openid/profile/email/offline_access automatically.) → Add. If your tenant requires admin consent, click “Grant admin consent”.", cta: null, url: null },
  { title: "Make the secret and paste the keys here", body: "Certificates & secrets → New client secret → copy the Value immediately (it starts with ~ or a long string and is shown once). Then copy the Application (client) ID from the app Overview. Paste both below — the app verifies them with Microsoft before saving.", cta: null, url: null },
] as const;

export function MicrosoftSetupModal({ open, onClose, onDone, redirectUri }: { open: boolean; onClose: () => void; onDone?: () => void; redirectUri: string }) {
  const [step, setStep] = useState(0);
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [tenantId, setTenantId] = useState("common");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const paste = async (setter: (v: string) => void) => { try { setter(await navigator.clipboard.readText()); } catch {} };
  const save = async () => {
    setBusy(true); setError("");
    try {
      const r = await api("/api/setup/microsoft", { method: "POST", body: JSON.stringify({ clientId, clientSecret, tenantId }) });
      setDone(r.message || "Saved.");
      onDone?.();
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  const s = STEPS[step];
  return (
    <Modal open={open} onClose={onClose} title="Connect Microsoft 365 — 5 tiny steps">
      <p className="hint" style={{ marginTop: 0 }}>Microsoft only. One-time setup in the Microsoft Entra admin center (about 5 minutes), then this app signs in with your QuadReal Microsoft 365 account. Read-only: Mail, Calendar, Files and Tasks.</p>
      <ol style={{ display: "flex", gap: 6, padding: 0, listStyle: "none", margin: "10px 0 16px" }} aria-label="Setup progress">
        {STEPS.map((_, i) => (
          <li key={i} aria-hidden style={{ flex: 1, height: 8, borderRadius: 99, background: i <= step ? "var(--accent)" : "var(--line)" }} />
        ))}
      </ol>
      <h3 style={{ margin: "0 0 8px", color: "var(--accent2)" }}>Step {step + 1} of 5: {s.title}</h3>
      <p style={{ lineHeight: 1.65 }}>{s.body}</p>
      {step === 0 && s.url && <a className="btn primary small" href={s.url} target="_blank" rel="noreferrer">Open Entra admin center</a>}
      {step === 2 && (
        <label className="field"><span>Redirect URI — paste this exact address into Entra</span>
          <input className="inp" readOnly value={redirectUri} onFocus={(e) => e.currentTarget.select()} autoCapitalize="off" autoCorrect="off" />
        </label>
      )}
      {step === 4 && (
        <>
          <label className="field"><span>Application (client) ID</span>
            <span style={{ display: "flex", gap: 8 }}><input className="inp" value={clientId} onChange={(e) => setClientId(e.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" autoCapitalize="off" autoCorrect="off" />
            <button type="button" className="btn ghost small" onClick={() => paste(setClientId)}>Paste</button></span>
          </label>
          <label className="field"><span>Client secret Value</span>
            <span style={{ display: "flex", gap: 8 }}><input className="inp" type="password" value={clientSecret} onChange={(e) => setClientSecret(e.target.value)} autoCapitalize="off" autoCorrect="off" />
            <button type="button" className="btn ghost small" onClick={() => paste(setClientSecret)}>Paste</button></span>
          </label>
          <label className="field"><span>Directory (tenant) ID — or “common”</span>
            <input className="inp" value={tenantId} onChange={(e) => setTenantId(e.target.value)} autoCapitalize="off" autoCorrect="off" />
          </label>
          {error && <p className="errbox" role="alert">{error}</p>}
          {done && <p className="okbox" role="status">{done}</p>}
          <button type="button" className="btn primary" disabled={!clientId || !clientSecret || busy} onClick={save}>{busy ? "Checking with Microsoft…" : "Save & verify with Microsoft"}</button>
        </>
      )}
      <div style={{ position: "sticky", bottom: 0, background: "#fff", paddingTop: 16, marginTop: 20, display: "flex", justifyContent: "space-between", gap: 10, borderTop: "1px solid var(--line)" }}>
        <button type="button" className="btn ghost small" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <span className="hint">Step {step + 1} / 5</span>
        {step < 4 ? <button type="button" className="btn primary small" onClick={() => setStep(step + 1)}>Next</button> : <button type="button" className="btn ghost small" onClick={onClose}>Close</button>}
      </div>
    </Modal>
  );
}
