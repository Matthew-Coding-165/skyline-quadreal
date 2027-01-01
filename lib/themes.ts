export type Theme = { id: string; name: string; accent: string; accent2: string; deep: string };
export const THEMES: Theme[] = [
  { id: "midnight", name: "QuadReal Midnight", accent: "#4974FF", accent2: "#173073", deep: "#0E2156" },
  { id: "qrblue", name: "QR Blue", accent: "#2F5BFF", accent2: "#4974FF", deep: "#173073" },
  { id: "harbour", name: "Harbour", accent: "#0E7C86", accent2: "#173073", deep: "#0B2B4A" },
  { id: "plum", name: "Boardroom Plum", accent: "#7A4FA3", accent2: "#173073", deep: "#241040" },
];
export const themeById = (id: string) => THEMES.find((t) => t.id === id) || THEMES[0];
export function applyTheme(id: string) {
  const t = themeById(id);
  const r = document.documentElement.style;
  r.setProperty("--accent", t.accent); r.setProperty("--accent2", t.accent2); r.setProperty("--deep", t.deep);
  try { localStorage.setItem("qrpresident_theme", id); } catch {}
}
export function storedTheme(): string {
  try { return localStorage.getItem("qrpresident_theme") || "midnight"; } catch { return "midnight"; }
}
