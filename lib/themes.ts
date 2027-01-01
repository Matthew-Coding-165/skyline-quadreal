export type Theme = { id: string; name: string; accent: string; accent2: string; deep: string };
export const THEMES: Theme[] = [
  { id: "sapphire", name: "Liquid Sapphire", accent: "#5B8CFF", accent2: "#A9C6FF", deep: "#060A18" },
  { id: "cyan", name: "Liquid Cyan", accent: "#38BDF8", accent2: "#A5E7FF", deep: "#04121C" },
  { id: "violet", name: "Liquid Violet", accent: "#8B7CFF", accent2: "#C4B8FF", deep: "#0B0818" },
  { id: "azure", name: "Midnight Azure", accent: "#3B82F6", accent2: "#93C5FD", deep: "#050B1A" },
];
export const themeById = (id: string) => THEMES.find((t) => t.id === id) || THEMES[0];
export function applyTheme(id: string) {
  const t = themeById(id);
  const r = document.documentElement.style;
  r.setProperty("--accent", t.accent); r.setProperty("--accent2", t.accent2); r.setProperty("--deep", t.deep);
  try { localStorage.setItem("skyline_theme", id); } catch {}
}
export function storedTheme(): string {
  try { return localStorage.getItem("skyline_theme") || "sapphire"; } catch { return "sapphire"; }
}
