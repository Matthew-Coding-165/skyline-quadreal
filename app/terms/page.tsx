import Link from "next/link";
export const metadata = { title: "Terms — QuadReal President AI" };
export default function TermsPage() {
  return (
    <main id="main" style={{ maxWidth: 780, margin: "0 auto", padding: "36px 18px 64px", lineHeight: 1.7 }}>
      <h1 style={{ color: "var(--accent2)" }}>Terms of use</h1>
      <p className="hint">Starting template for an internal executive tool — not legal advice.</p>
      <h2>Purpose</h2>
      <p>QuadReal President AI is a private briefing workspace for the President of QuadReal Property Group. It connects Microsoft 365 (read-only) and an AI API key to produce briefings, talking points and polished drafts of your own text.</p>
      <h2>Accuracy</h2>
      <p>AI output can be wrong and demo/sample output is illustrative. Verify every name, number, date and commitment before anything leaves the office. This app does not send mail, approve documents or make decisions on your behalf.</p>
      <h2>Credentials</h2>
      <p>Workspace setup keys (Microsoft Entra, AI) are stored server-side and should be restricted to authorised operators (see SETUP_TOKEN). Never paste QuadReal production secrets into a publicly reachable demo instance.</p>
      <h2>Trademarks</h2>
      <p>Microsoft, Outlook, OneDrive, SharePoint, Teams and Graph are trademarks of the Microsoft group. QuadReal is a trademark of QuadReal Property Group. Use here identifies integrations only.</p>
      <p><Link href="/">← Back</Link></p>
    </main>
  );
}
