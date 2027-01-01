export type Theme = { id: string; name: string; accent: string; accent2: string; deep: string };
export const THEMES: Theme[] = [
  { id: "brass", name: "Boardroom Brass", accent: "#B07D2B", accent2: "#1E3329", deep: "#14231C" },
  { id: "ink", name: "Ink & Cream", accent: "#8C2F39", accent2: "#232323", deep: "#141414" },
  { id: "harbour", name: "Harbour Slate", accent: "#0E6E6E", accent2: "#173A3A", deep: "#0F2B2B" },
  { id: "midnight", name: "Midnight Line", accent: "#4974FF", accent2: "#173073", deep: "#0E2156" },
];
export const themeById = (id: string) => THEMES.find((t) => t.id === id) || THEMES[0];
export function applyTheme(id: string) {
  const t = themeById(id);
  const r = document.documentElement.style;
  r.setProperty("--accent", t.accent); r.setProperty("--accent2", t.accent2); r.setProperty("--deep", t.deep);
  try { localStorage.setItem("skyline_theme", id); } catch {}
}
export function storedTheme(): string {
  try { return localStorage.getItem("skyline_theme") || localStorage.getItem("qrpresident_theme") || "brass"; } catch { return "brass"; }
}
