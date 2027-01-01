import Link from "next/link";
export const metadata = { title: "Privacy — QuadReal President AI" };
export default function PrivacyPage() {
  return (
    <main id="main" style={{ maxWidth: 780, margin: "0 auto", padding: "36px 18px 64px", lineHeight: 1.7 }}>
      <h1 style={{ color: "var(--accent2)" }}>Privacy</h1>
      <p className="hint">Starting template for an internal executive tool — not legal advice. Review with QuadReal Legal/Privacy before any wider use.</p>
      <h2>What this app stores</h2>
      <p>On the server that hosts this app: your account record (name, email, title), Microsoft 365 OAuth tokens (server-side only), decisions/tasks you create, briefings you generate, focus sessions, and the workspace Microsoft Entra + AI credentials pasted in the setup wizards. Data lives in a single JSON store (<code>data/store.json</code>) on a persistent disk.</p>
      <h2>Microsoft 365</h2>
      <p>Sign-in and sync use Microsoft Entra ID and Microsoft Graph with read-only delegated scopes (Mail.Read, Calendars.Read, Files.Read.All, Tasks.Read, Team.ReadBasic.All, User.Read). Recent mail subjects, calendar events, file names and task titles are cached to build briefings. Disconnecting in Connectors clears the token and cache.</p>
      <h2>AI provider</h2>
      <p>Questions and pasted drafts are sent to the AI endpoint whose key you connected (e.g. NVIDIA NIM, OpenAI, Azure OpenAI). Free-tier/demo providers may collect prompts to improve their products — do not send board-confidential material through a free tier. Use a QuadReal-approved paid/Azure endpoint for sensitive work.</p>
      <h2>No Google</h2>
      <p>This app contains no Google sign-in, Google APIs or Google data processing of any kind.</p>
      <h2>Your controls</h2>
      <p>Settings → Data exports your data as JSON (tokens excluded) or deletes your account and workspace data on this server. Sample-preview data is illustrative only.</p>
      <p><Link href="/">← Back</Link></p>
    </main>
  );
}
