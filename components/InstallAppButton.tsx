"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { Modal } from "./Modal";
import { usePwaInstall } from "./usePwaInstall";

export function InstallAppButton({ compact = false }: { compact?: boolean }) {
  const { available, installed, promptInstall } = usePwaInstall();
  const [open, setOpen] = useState(false);
  if (installed) return null;
  const onClick = async () => { if (!(await promptInstall())) setOpen(true); };
  return (
    <>
      <button type="button" className="btn ghost small" onClick={onClick} aria-label="Install app">
        <Download size={17} />{compact ? "" : " Install app"}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Install QuadReal President AI">
        <p className="hint">One tap where your browser supports it; otherwise:</p>
        <ol style={{ lineHeight: 1.8 }}>
          <li><strong>Chrome / Edge (desktop):</strong> address-bar install icon, or ⋮ → “Install app”.</li>
          <li><strong>iPhone / iPad (Safari):</strong> Share → <strong>Add to Home Screen</strong>.</li>
          <li><strong>Android:</strong> ⋮ → <strong>Install app</strong>.</li>
          <li><strong>Mac Safari:</strong> File → Add to Dock.</li>
        </ol>
        <label className="field"><span>App link (copy this)</span>
          <input className="inp" readOnly value={typeof window !== "undefined" ? window.location.origin + "/login" : "/login"} onFocus={(e) => e.currentTarget.select()} />
        </label>
        <a className="btn primary" href="/login">Open in your browser instead</a>
      </Modal>
    </>
  );
}
