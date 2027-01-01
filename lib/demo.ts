import { addDaysKey, todayKey } from "./format";
import type { ConnectorData, Task } from "./types";

/** Clearly-labelled SAMPLE executive data — used only for the explicit sample preview, never presented as connected. */
export function demoTasks(userId: string): Task[] {
  const t = todayKey();
  const rows: Array<[string, string, string]> = [
    ["Approve Q3 capital plan before Investment Committee", "Confirm the phased capex envelope and the two assets flagged for hold/sell review.", t],
    ["Call on the Harbourfront refinancing terms", "Legal has the lender markup; decision needed before Friday's call.", addDaysKey(t, 1)],
    ["Review Board pack — Executive Chair's comments", "Two pages returned with margin notes on liquidity and development exposure.", addDaysKey(t, 2)],
    ["Sign off on the Lisbon closing documents", "Countersignature after external counsel confirms title items.", addDaysKey(t, 3)],
    ["Decide on the Toronto office conversion pilot", "One-page brief in OneDrive from Development.", addDaysKey(t, 5)],
  ];
  return rows.map(([title, detail, dueDate], i) => ({
    id: `demo_task_${i + 1}`, userId, title, detail, dueDate,
    status: i === 0 ? "doing" : "todo", source: "manual", createdAt: new Date().toISOString(),
  }));
}

export function demoConnectors(): ConnectorData {
  const t = todayKey();
  return {
    live: false,
    mail: [
      { title: "Board pack final — liquidity section updated", meta: "Executive Chair · unread" },
      { title: "Harbourfront refinance: lender markup returned", meta: "General Counsel" },
      { title: "Lisbon closing checklist — title items cleared", meta: "External counsel" },
      { title: "Q3 results rehearsal: 30 minutes held Thursday", meta: "CFO office" },
    ],
    calendar: [
      { title: "Executive Committee", meta: `${t} 09:00 · President's Boardroom` },
      { title: "Call with the Executive Chair", meta: `${addDaysKey(t, 1)} 11:30` },
      { title: "Investment Committee", meta: `${addDaysKey(t, 2)} 14:00` },
      { title: "Site walk — Harbourfront phase 2", meta: `${addDaysKey(t, 3)} 10:00 · Off-site` },
    ],
    files: [
      { title: "Q3 Board Pack v7.docx (OneDrive)", meta: "Edited today" },
      { title: "Capital Plan FY26.xlsx (SharePoint)", meta: "Edited yesterday" },
      { title: "Harbourfront Refinancing — Terms.pdf", meta: "Edited 2 days ago" },
      { title: "President's Remarks — Investor Day.docx", meta: "Edited 3 days ago" },
    ],
    tasks: [
      { title: "Approve Q3 capital plan", meta: "Due today" },
      { title: "Sign Lisbon closing documents", meta: "Due in 3 days" },
    ],
    syncedAt: new Date().toISOString(),
  };
}

export const DEMO_USER = { name: "Sample President", email: "sample@preview.quadreal-president.ai", title: "President, QuadReal Property Group (sample)" };
