"use client";
import { Suspense, useEffect, useState } from "react";
import { Mail } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { MicrosoftSetupModal } from "@/components/MicrosoftSetupModal";
import { MsIcon } from "@/components/MsIcon";

function friendlyError(code: string): string {
  const c = code.toLowerCase();
  if (c.includes("redirect_uri") || c.includes("aadsts50011")) return "Redirect URI mismatch: paste this app’s exact redirect address into Entra → Authentication → Web (step 3 of the wizard), then try again.";
  if (c.includes("invalid_client") || c.includes("aadsts700016") || c.includes("aadsts7000112")) return "Microsoft rejected the Client ID/secret. Re-copy them in Entra (Overview + Certificates & secrets → Value) and save again in the wizard. Secrets expire — make a new one if needed.";
  if (c.includes("interaction_required") || c.includes("consent")) return "Admin consent is needed: ask QuadReal IT to grant consent for Mail.Read, Calendars.Read, Files.Read.All and Tasks.Read in Entra → API permissions.";
  if (c.includes("access_denied") || c.includes("cancel")) return "Sign-in was cancelled or denied. Try Continue with Microsoft again.";
  if (c.includes("no email")) return "Microsoft connected but returned no email — check the User.Read / email scopes and try again.";
  return code;
}

function LoginInner() {
  const [msConfigured, setMsConfigured] = useState<boolean | null>(null);
  const [appUrl, setAppUrl] = useState("");
  const [wizard, setWizard] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/me"); const j = await r.json();
        setMsConfigured(Boolean(j?.config?.microsoftConfigured)); setAppUrl(j?.config?.appUrl || window.location.origin);
      } catch { setMsConfigured(false); setAppUrl(window.location.origin); }
    })();
    const e = new URLSearchParams(window.location.search).get("appError");
    if (e) setError(friendlyError(decodeURIComponent(e)));
  }, []);

  return (
    <main id="main" style={{ minHeight: "100vh", background: "var(--bg)", borderTop: "6px solid var(--accent2)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <section className="card" style={{ maxWidth: 520, width: "100%", padding: 30 }} aria-labelledby="login-h">
        <BrandLogo />
        <h1 id="login-h" style={{ color: "var(--accent2)", margin: "18px 0 8px" }}>Sign in with Microsoft 365</h1>
        <p className="hint" style={{ marginTop: 0 }}>Skyline is Microsoft-only. Connect your own Microsoft account (personal account = no employer approval needed) and — after the one-time setup — your AI API key, and the desk opens. No Google sign-in exists in this app.</p>
        {error && <p className="errbox" role="alert">{error}</p>}
        {msConfigured === null && <p className="hint">Checking setup…</p>}
        {msConfigured && (
          <p style={{ display: "grid", gap: 10 }}>
            <a className="btn primary" href="/api/auth/microsoft" style={{ justifyContent: "center" }}><Mail size={19} /> Continue with Microsoft</a>
            <button type="button" className="btn ghost" onClick={() => setWizard(true)}>Change Entra app keys</button>
          </p>
        )}
        {msConfigured === false && (
          <p style={{ display: "grid", gap: 10 }}>
            <button type="button" className="btn primary" onClick={() => setWizard(true)} style={{ justifyContent: "center" }}><Mail size={19} /> Set up Microsoft 365</button>
            <span className="hint" style={{ textAlign: "center" }}>First time? The 5-step wizard registers the Entra app, then you sign in here. About 5 minutes, once.</span>
          </p>
        )}
        <hr style={{ borderColor: "var(--line)", margin: "22px 0" }} />
        <div aria-hidden style={{ display: "flex", gap: 10, justifyContent: "center", margin: "18px 0 4px" }}>
          <MsIcon name="outlook" size={34} /><MsIcon name="calendar" size={34} /><MsIcon name="onedrive" size={34} /><MsIcon name="teams" size={34} /><MsIcon name="todo" size={34} /><MsIcon name="word" size={34} /><MsIcon name="excel" size={34} /><MsIcon name="powerpoint" size={34} />
        </div>
        <p className="hint" style={{ textAlign: "center", marginTop: 4 }}>Outlook · Calendar · OneDrive · Teams · To Do · Word · Excel · PowerPoint</p>
        <hr style={{ borderColor: "rgba(255,255,255,.12)", margin: "18px 0" }} />
        <p className="hint">Just looking around?</p>
        <a className="btn ghost" href="/api/auth/demo" style={{ width: "100%", justifyContent: "center" }}>Preview the sample workspace (not connected)</a>
        <p className="hint" style={{ marginTop: 8 }}>Sample mode is banner-labelled on every page and never pretends your tools are connected.</p>
        <p style={{ marginTop: 18 }}><a href="/">← Back to overview</a></p>
      </section>
      <MicrosoftSetupModal open={wizard} onClose={() => setWizard(false)} redirectUri={`${appUrl}/api/auth/microsoft/callback`} onDone={() => setMsConfigured(true)} />
    </main>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<main id="main" style={{ padding: 40 }}>Loading sign-in…</main>}><LoginInner /></Suspense>;
}
