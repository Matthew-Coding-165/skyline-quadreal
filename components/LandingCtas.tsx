"use client";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { usePwaInstall } from "./usePwaInstall";
import { InstallAppButton } from "./InstallAppButton";

function detectDevice(): string {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/i.test(ua);
  const android = /Android/i.test(ua);
  const chromeOS = /CrOS/.test(ua);
  const win = /Windows/.test(ua);
  const mac = /Macintosh|Mac OS X/.test(ua);
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "your browser";
  const os = chromeOS ? "Chromebook" : ios ? (/iPad/.test(ua) ? "iPad" : "iPhone") : android ? "Android" : win ? "Windows" : mac ? "Mac" : "desktop";
  const hint = ios ? "Tap Share → Add to Home Screen to install." : chromeOS ? "Tap “Install app” when Chrome offers it, or use the address-bar install icon." : android ? "Tap ⋮ → Install app, or the button below." : "Use the address-bar install icon in Chrome/Edge, or the button below.";
  return `Detected: ${os} · ${browser}. ${hint}`;
}

export function LandingCtas({ primaryLabel = "Open in your browser", dark = false }: { primaryLabel?: string; dark?: boolean }) {
  const { available, installed, promptInstall } = usePwaInstall();
  const [device, setDevice] = useState("");
  useEffect(() => { setDevice(detectDevice()); }, []);
  const install = async () => { if (!(await promptInstall())) document.getElementById("install-fallback")?.scrollIntoView({ behavior: "smooth" }); };
  return (
    <div>
      <div className="lp-ctas">
        <a className="btn primary" href="/login">{primaryLabel}</a>
        {!installed && (
          <button type="button" className="btn ghost" onClick={install} style={dark ? { background: "transparent", color: "#F7F2E9", borderColor: "rgba(247,242,233,.6)" } : undefined}>
            <Download size={19} /> {available ? "Install app (one tap)" : "Download / Install app"}
          </button>
        )}
      </div>
      {device && <p className="lp-device" role="status" style={dark ? { color: "rgba(247,242,233,.85)" } : undefined}>{device}</p>}
      <span id="install-fallback" style={{ display: "none" }} />
      <InstallAppButton />
    </div>
  );
}
