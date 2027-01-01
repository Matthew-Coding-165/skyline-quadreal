"use client";
import { useEffect } from "react";
export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    const w = window as any;
    w.__qrInstallPrompt = null;
    const h = (e: Event) => { e.preventDefault(); w.__qrInstallPrompt = e; window.dispatchEvent(new CustomEvent("qr-install-available")); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);
  return null;
}
