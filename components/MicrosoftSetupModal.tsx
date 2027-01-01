"use client";
import { useState } from "react";
import { Modal } from "./Modal";
import { api } from "./AppProvider";

const STEPS = [
  { title: "Open the app registrations page with your own Microsoft account", body: "Go to portal.azure.com and sign in with your PERSONAL Microsoft account (outlook.com / hotmail.com / your own) — this route needs NO employer or IT approval of any kind. Left menu → App registrations. (Only choose a work/QuadReal tenant if you specifically want work mail, knowing your tenant policy may ask IT for admin consent.)", cta: "Open App registrations", url: "https://portal.azure.com/#blade/Microsoft_AAD_RegisteredApps/ApplicationsListBlade" },
  { title: "Register the app", body: "New registration → Name: Skyline → Supported account types: “Personal Microsoft accounts only” (recommended — zero employer approval) → Register. No client secret in this step.", cta: null, url: null },
  { title: "Add the sign-in redirect address", body: "Your app → Authentication → Add a platform → Web → paste the exact redirect URI below into “Redirect URIs” → Configure. Implicit grant: leave both boxes unticked.", cta: null, url: null },
  { title: "Add the Microsoft permissions", body: "API permissions → Add a permission → Microsoft Graph → Delegated permissions → tick: User.Read, Mail.Read, Calendars.Read, Files.Read.All, Tasks.Read, Team.ReadBasic.All. (Sign-in also asks for openid/profile/email/offline_access automatically.) → Add. Personal accounts consent instantly at sign-in — no approval step exists. (Work/QuadReal tenants may require IT admin consent; that is exactly why the personal route is the default.)", cta: null, url: null },
  { title: "Make the secret and paste the keys here", body: "Certificates & secrets → New client secret → copy the Value immediately (it starts with ~ or a long string and is shown once). Then copy the Application (client) ID from the app Overview. Paste both below — the app verifies them with Microsoft before saving.", cta: null, url: null },
] as const;

export function MicrosoftSetupModal({ open, onClose, onDone, redirectUri }: { open: boolean; onClose: () => void; onDone?: () => void; redirectUri: string }) {
  const [step, setStep] = useState(0);
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [tenantId, setTenantId] = useState("consumers");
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
      <p className="hint" style={{ marginTop: 0 }}>Microsoft only, and <strong>no work approval needed</strong>: register the free app under your own <strong>personal</strong> Microsoft account (about 5 minutes), then Skyline signs in with that account. Read-only: Mail, Calendar, Files and Tasks. Prefer your QuadReal work account instead? It works too — some tenants ask IT for a one-time admin consent; the personal route never does.</p>
      <ol style={{ display: "flex", gap: 6, padding: 0, listStyle: "none", margin: "10px 0 16px" }} aria-label="Setup progress">
        {STEPS.map((_, i) => (
          <li key={i} aria-hidden style={{ flex: 1, height: 8, borderRadius: 99, background: i <= step ? "var(--accent)" : "var(--line)" }} />
        ))}
      </ol>
      <h3 style={{ margin: "0 0 8px", color: "var(--accent2)" }}>Step {step + 1} of 5: {s.title}</h3>
      <p style={{ lineHeight: 1.65 }}>{s.body}</p>
      {step === 0 && s.url && <a className="btn primary small" href={s.url} target="_blank" rel="noreferrer">Open App registrations (personal account)</a>}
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
          <label className="field"><span>Directory (tenant) — “consumers” for personal accounts (default), “common” for work+personal, or a tenant ID</span>
            <input className="inp" value={tenantId} onChange={(e) => setTenantId(e.target.value)} autoCapitalize="off" autoCorrect="off" />
          </label>
          {error && <p className="errbox" role="alert">{error}</p>}
          {done && <p className="okbox" role="status">{done}</p>}
          <button type="button" className="btn primary" disabled={!clientId || !clientSecret || busy} onClick={save}>{busy ? "Checking with Microsoft…" : "Save & verify with Microsoft"}</button>
        </>
      )}
      <div style={{ position: "sticky", bottom: 0, background: "transparent", paddingTop: 16, marginTop: 20, display: "flex", justifyContent: "space-between", gap: 10, borderTop: "1px solid var(--line)" }}>
        <button type="button" className="btn ghost small" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <span className="hint">Step {step + 1} / 5</span>
        {step < 4 ? <button type="button" className="btn primary small" onClick={() => setStep(step + 1)}>Next</button> : <button type="button" className="btn ghost small" onClick={onClose}>Close</button>}
      </div>
    </Modal>
  );
}
