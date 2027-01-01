import type { Metadata } from "next";
import { BrandLogo } from "@/components/BrandLogo";
import { LandingCtas } from "@/components/LandingCtas";
import { CalendarRange, Home, PenLine, Sparkles } from "lucide-react";
import { MsIcon } from "@/components/MsIcon";

export const metadata: Metadata = {
  title: "Skyline — Read the skyline. Run the meeting. | QuadReal President's Desk",
  description: "Skyline is the executive desk for the President of QuadReal Property Group: connect Microsoft 365 (Outlook, Calendar, OneDrive/SharePoint, Teams, Tasks) and your AI API key, then get one clear next decision, board-ready briefs and polished drafts. Microsoft only — no Google services.",
};

const FAQS: [string, string][] = [
  ["Does it use Google?", "No. Skyline is Microsoft-only by design: Microsoft Entra ID sign-in, Microsoft Graph for Outlook, Calendar, OneDrive/SharePoint, Teams and To Do, plus your AI API key. There are deliberately no Google variables, scopes or sign-ins anywhere in the app."],
  ["What do I connect first?", "Two things: (1) Microsoft 365 via a one-time, 5-step Entra app registration in the in-app wizard, then “Continue with Microsoft”; (2) your AI API key (NVIDIA NIM free key by default, or any OpenAI-compatible/Azure endpoint), tested live before saving. Real accounts see nothing until both are connected."],
  ["Is my mail and calendar really connected?", "Yes — read-only Microsoft Graph sync pulls recent Outlook mail, the next 7 days of calendar, recent OneDrive/SharePoint files and Microsoft To Do tasks. Briefs use that as context. Sample preview data is always banner-labelled “Sample preview — not connected.”"],
  ["Can it draft for the Board or investors?", "Drafts polishes your own draft in Board, Investor, Internal or Concise tone — same facts, names and numbers, nothing invented. Ask can also produce briefs, steps & owners, talking points and document analysis."],
  ["Where do keys live?", "Server-side in the app’s data store (or env vars). Keys are never sent back to the browser. Disconnecting Microsoft clears the token; Settings → Data can export or delete everything."],
];

const INDEX: { name: string; head: string; body: string; Icon: typeof Home }[] = [
  { name: "Today", head: "The front page of your desk", body: "One next decision at the top, Up next below it — then your live Office (Outlook · Calendar · OneDrive) one tab away.", Icon: Home },
  { name: "Ask", head: "Briefs in your voice", body: "Brief me, steps & owners, talking points, or document analysis — with your Microsoft 365 context included automatically. Saved to Library.", Icon: Sparkles },
  { name: "Drafts", head: "Remarks, polished", body: "Paste your own draft and get it back Board-, Investor- or Internal-ready. Same facts, names and numbers; nothing invented.", Icon: PenLine },
  { name: "Decisions", head: "The week, ruled", body: "Seven day columns plus an undated inbox: To decide → In progress → Decided. Focus blocks keep thinking time protected.", Icon: CalendarRange },
];

export default function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: "Skyline", url: process.env.APP_URL || "http://localhost:3000" },
      {
        "@type": "SoftwareApplication", name: "Skyline",
        alternateName: "QuadReal President's Desk",
        slogan: "Read the skyline. Run the meeting.",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web (iPhone, iPad, Android, Mac, Windows, Chromebook)",
        description: "Executive desk for the President of QuadReal Property Group using Microsoft 365 and an AI API key.",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Internal executive workspace" },
        featureList: ["Microsoft 365 Outlook, Calendar, OneDrive/SharePoint, Teams and Tasks (read-only)", "One next decision Today briefing", "Executive briefs, talking points and analysis", "Board/Investor draft polishing", "Decisions week planner and focus timer"],
      },
      { "@type": "FAQPage", mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="lp-nav">
        <a href="/" aria-label="Skyline home"><BrandLogo /></a>
        <nav className="links" aria-label="Landing">
          <a href="#index">The Desk</a><a href="#connect">Connect</a><a href="#faq">Questions</a>
          <a href="/login">Log in</a><a className="btn primary small" href="/login">Open Skyline</a>
        </nav>
      </header>

      <main id="main">
        <section className="lp-hero">
          <div className="lp-hero-inner">
            <p className="lp-kicker">The President&rsquo;s Desk &middot; QuadReal Property Group &middot; Microsoft 365 only</p>
            <h1>Read the skyline.<br /><em>Run the meeting.</em></h1>
            <p className="sub">Skyline puts your whole board on one desk: the decision that matters today, the mail and meetings behind it, and briefs and remarks drafted from your real Microsoft 365 — powered by your own AI key. Connect two things, then you&rsquo;re in.</p>
            <LandingCtas primaryLabel="Open Skyline" />
            <p className="lp-device">No Google services. No simulated &ldquo;connected&rdquo; data — the sample preview is always labelled as a sample.</p>
            <div aria-label="Connected Microsoft 365 apps" style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20, alignItems: "center" }}>
              <MsIcon name="outlook" size={38} /><MsIcon name="calendar" size={38} /><MsIcon name="onedrive" size={38} /><MsIcon name="teams" size={38} /><MsIcon name="todo" size={38} /><MsIcon name="word" size={38} /><MsIcon name="excel" size={38} /><MsIcon name="powerpoint" size={38} /><MsIcon name="sharepoint" size={38} /><MsIcon name="microsoft365" size={38} />
              <span style={{ color: "var(--mut)", fontSize: 14 }}>Outlook · Calendar · OneDrive · Teams · To Do · Word · Excel · PowerPoint · SharePoint</span>
            </div>
          </div>
        </section>

        <nav className="lp-index" id="index" aria-label="The desk">
          <ol>
            {INDEX.map(({ name, head, body, Icon }, i) => (
              <li key={name}>
                <span className="no" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <h2><Icon size={22} aria-hidden />{name} <span style={{ color: "var(--accent)", fontSize: 15, fontWeight: 600 }}>— {head}</span></h2>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </nav>

        <section className="lp-section" id="connect" aria-labelledby="how-h">
          <h2 className="title" id="how-h">Connect two things. Then you&rsquo;re in.</h2>
          <div className="lp-grid">
            <div className="lp-card"><h3>1 · Microsoft 365</h3><p>One-time Entra registration (5 tiny steps, copy buttons included), then &ldquo;Continue with Microsoft.&rdquo; Read-only Graph access to your QuadReal account: Mail.Read, Calendars.Read, Files.Read.All, Tasks.Read, Team.ReadBasic.All.</p></div>
            <div className="lp-card"><h3>2 · AI API key</h3><p>NVIDIA NIM free key by default — or OpenAI / Azure OpenAI. Tested live in the app before saving; stored server-side only.</p></div>
            <div className="lp-card"><h3>Library</h3><p>Every brief saved and searchable, plus your recent Office files. Export or delete your data any time in Settings.</p></div>
          </div>
        </section>

        <section className="lp-section lp-faq" id="faq" aria-labelledby="faq-h">
          <h2 className="title" id="faq-h">Questions</h2>
          {FAQS.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p style={{ lineHeight: 1.65, color: "var(--mut)" }}>{a}</p></details>
          ))}
        </section>

        <section className="lp-final">
          <div className="lp-final-inner">
            <h2>See the whole board.<br /><em>Make the call.</em></h2>
            <p style={{ fontSize: 18, opacity: .9 }}>Microsoft 365 + your AI key. About five minutes to set up, once.</p>
            <LandingCtas primaryLabel="Open Skyline" dark />
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <p><strong style={{ color: "#F7F2E9" }}>Skyline</strong> — the QuadReal President&rsquo;s Desk. Microsoft, Outlook, OneDrive, SharePoint, Teams and Microsoft Graph are trademarks of the Microsoft group. QuadReal is a trademark of QuadReal Property Group. Logos identify the integrations only.</p>
        <p><a href="/login">Log in</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · Microsoft 365 only — no Google services.</p>
      </footer>
    </>
  );
}
