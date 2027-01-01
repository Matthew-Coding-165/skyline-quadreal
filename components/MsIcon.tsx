export type MsApp = "outlook" | "calendar" | "onedrive" | "teams" | "todo" | "word" | "excel" | "powerpoint" | "sharepoint" | "microsoft365";

export const MS_LABEL: Record<MsApp, string> = {
  outlook: "Outlook", calendar: "Calendar", onedrive: "OneDrive", teams: "Teams", todo: "To Do",
  word: "Word", excel: "Excel", powerpoint: "PowerPoint", sharepoint: "SharePoint", microsoft365: "Microsoft 365",
};

/** Real Microsoft 365 app tile (local SVG in public/logos/ms365). */
export function MsIcon({ name, size = 22 }: { name: MsApp; size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/logos/ms365/${name}.svg`} alt={MS_LABEL[name]} width={size} height={size} style={{ borderRadius: Math.max(4, size * 0.24), display: "inline-block", verticalAlign: "middle", flexShrink: 0 }} />
  );
}

export function fileAppIcon(title: string): MsApp {
  const t = title.toLowerCase();
  if (/\.(docx?|doc|wps)($|\s)/.test(t) || t.includes("word")) return "word";
  if (/\.xlsx?($|\s)/.test(t) || t.includes("excel")) return "excel";
  if (/\.pptx?($|\s)/.test(t) || t.includes("powerpoint") || t.includes("slides")) return "powerpoint";
  if (t.includes("sharepoint")) return "sharepoint";
  return "onedrive";
}
