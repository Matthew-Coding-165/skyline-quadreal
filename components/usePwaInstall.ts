"use client";
import { useEffect, useState } from "react";

export function usePwaInstall() {
  const [available, setAvailable] = useState(false);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const w = window as any;
    const mq = window.matchMedia("(display-mode: standalone)");
    setInstalled(mq.matches || w.navigator.standalone === true);
    const sync = () => setAvailable(Boolean(w.__qrInstallPrompt));
    sync();
    const on = () => sync();
    window.addEventListener("qr-install-available", on);
    window.addEventListener("appinstalled", () => setInstalled(true));
    return () => { window.removeEventListener("qr-install-available", on); };
  }, []);
  const promptInstall = async () => {
    const w = window as any;
    const p = w.__qrInstallPrompt;
    if (!p) return false;
    await p.prompt();
    w.__qrInstallPrompt = null; setAvailable(false);
    return true;
  };
  return { available, installed, promptInstall };
}
