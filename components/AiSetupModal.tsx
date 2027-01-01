"use client";
import { useState } from "react";
import { Modal } from "./Modal";
import { api } from "./AppProvider";

const PRESETS = [
  { id: "nvidia", label: "NVIDIA NIM (free developer key — default)", baseUrl: "https://integrate.api.nvidia.com/v1", model: "nvidia/nemotron-3-ultra-550b-a55b", visionModel: "nvidia/nemotron-3.5-super-vl-120b-a12b", url: "https://build.nvidia.com/settings/api-keys" },
  { id: "openai", label: "OpenAI", baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini", visionModel: "gpt-4o-mini", url: "https://platform.openai.com/api-keys" },
  { id: "custom", label: "Custom OpenAI-compatible endpoint (e.g. Azure OpenAI)", baseUrl: "", model: "", visionModel: "", url: null },
] as const;

export function AiSetupModal({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone?: () => void }) {
  const [presetId, setPresetId] = useState<string>("nvidia");
  const preset = PRESETS.find((p) => p.id === presetId) || PRESETS[0];
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState<string>(PRESETS[0].baseUrl);
  const [model, setModel] = useState<string>(PRESETS[0].model);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const pick = (id: string) => {
    const p = PRESETS.find((x) => x.id === id) || PRESETS[0];
    setPresetId(id); setBaseUrl(p.baseUrl); setModel(p.model); setError(""); setDone("");
  };
  const save = async () => {
    setBusy(true); setError("");
    try {
      const r = await api("/api/setup/ai", { method: "POST", body: JSON.stringify({ apiKey, baseUrl, model, visionModel: preset.visionModel || undefined }) });
      setDone(r.message || "Saved."); onDone?.();
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Connect your AI API key — 3 tiny steps">
      <p className="hint" style={{ marginTop: 0 }}>This key powers Ask, Drafts and briefings. It is tested live before saving and stored server-side only — never sent back to the browser.</p>
      <ol style={{ lineHeight: 1.7, paddingLeft: 20 }}>
        <li>Choose a provider below (NVIDIA’s free developer key is the default).</li>
        <li>Open its API keys page, create a key, and copy it.{preset.url && <> <a href={preset.url} target="_blank" rel="noreferrer">Open the keys page</a></>}</li>
        <li>Paste the key here and tap <strong>Save &amp; test key</strong>.</li>
      </ol>
      <label className="field"><span>Provider</span>
        <select className="inp" value={presetId} onChange={(e) => pick(e.target.value)}>
          {PRESETS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      </label>
      <label className="field"><span>API key</span>
        <span style={{ display: "flex", gap: 8 }}>
          <input className="inp" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder={presetId === "nvidia" ? "nvapi-…" : "sk-…"} autoCapitalize="off" autoCorrect="off" />
          <button type="button" className="btn ghost small" onClick={async () => { try { setApiKey(await navigator.clipboard.readText()); } catch {} }}>Paste</button>
        </span>
      </label>
      <label className="field"><span>Base URL</span><input className="inp" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} autoCapitalize="off" autoCorrect="off" /></label>
      <label className="field"><span>Model</span><input className="inp" value={model} onChange={(e) => setModel(e.target.value)} autoCapitalize="off" autoCorrect="off" /></label>
      {error && <p className="errbox" role="alert">{error}</p>}
      {done && <p className="okbox" role="status">{done}</p>}
      <p className="hint">Honest note: free-tier keys (e.g. NVIDIA developer trial) are for evaluation — prompts may be collected by the provider. For board-confidential material, use a paid/Azure endpoint provided by QuadReal IT.</p>
      <button type="button" className="btn primary" disabled={!apiKey || busy} onClick={save}>{busy ? "Testing key live…" : "Save & test key"}</button>
    </Modal>
  );
}
