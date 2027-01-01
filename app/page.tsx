import type { Metadata } from "next";
import { BrandLogo } from "@/components/BrandLogo";
import { LandingCtas } from "@/components/LandingCtas";

export const metadata: Metadata = {
  title: "QuadReal President AI — Never wonder what's next. | Microsoft 365 executive briefing",
  description: "The private briefing workspace for the President of QuadReal Property Group: connect Microsoft 365 (Outlook, Calendar, OneDrive/SharePoint, Teams, Tasks) and your AI API key, then get one clear next decision, board-ready briefs and polished drafts. Microsoft only — no Google services.",
};

const FAQS: [string, string][] = [
  ["Does it use Google?", "No. QuadReal President AI is Microsoft-only by design: Microsoft Entra ID sign-in, Microsoft Graph for Outlook, Calendar, OneDrive/SharePoint, Teams and To Do, plus your AI API key. There are deliberately no Google variables, scopes or sign-ins anywhere in the app."],
  ["What do I connect first?", "Two things: (1) Microsoft 365 via a one-time, 5-step Entra app registration in the in-app wizard, then “Continue with Microsoft”; (2) your AI API key (NVIDIA NIM free key by default, or any OpenAI-compatible/Azure endpoint), tested live before saving. Real accounts see nothing until both are connected."],
  ["Is my mail and calendar really connected?", "Yes — read-only Microsoft Graph sync pulls recent Outlook mail, the next 7 days of calendar, recent OneDrive/SharePoint files and Microsoft To Do tasks. Briefs use that as context. Sample preview data is always banner-labelled “Sample preview — not connected.”"],
  ["Can it draft for the Board or investors?", "Drafts polishes your own draft in Board, Investor, Internal or Concise tone — same facts, names and numbers, nothing invented. Ask can also produce briefs, steps & owners, talking points and document analysis."],
  ["Where do keys live?", "Server-side in the app’s data store (or env vars). Keys are never sent back to the browser. Disconnecting Microsoft clears the token; Settings → Data can export or delete everything."],
];

export default function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: "QuadReal President AI", url: process.env.APP_URL || "http://localhost:3000" },
      {
        "@type": "SoftwareApplication", name: "QuadReal President AI",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web (iPhone, iPad, Android, Mac, Windows, Chromebook)",
        description: "Executive briefing workspace for the President of QuadReal Property Group using Microsoft 365 and an AI API key.",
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
        <a href="/" aria-label="QuadReal President AI home"><BrandLogo light /></a>
        <nav className="links" aria-label="Landing">
          <a href="#today">Today</a><a href="#ask">Ask</a><a href="#drafts">Drafts</a><a href="#connectors">Connectors</a><a href="#faq">FAQ</a>
          <a href="/login">Log in</a><a className="btn primary small" href="/login">Open President AI</a>
        </nav>
      </header>

      <main id="main">
        <section className="lp-hero">
          <p className="tag" style={{ background: "rgba(255,255,255,.16)", color: "#fff" }}>For the President · QuadReal Property Group · Microsoft 365 only</p>
          <h1>Never wonder <em>what’s next.</em></h1>
          <p className="sub">Your morning briefing, board-ready briefs and polished drafts — built on your real Outlook, Calendar, OneDrive and Tasks, powered by your own AI API key. Connect two things, then you’re in.</p>
          <LandingCtas />
          <p className="lp-device">No Google services. No simulated “connected” data — sample preview is always labelled.</p>
        </section>

        <div className="lp-panels">
          <section className="lp-panel a" id="today">
            <h2>Today</h2><p>One next decision at the top, Up next below it, and your live Office (Outlook · Calendar · OneDrive) one tab away.</p>
            <div className="lp-mock"><strong>Now:</strong> Approve the Q3 capital plan before Investment Committee.<br />Then: Harbourfront refinance call · Board pack · Lisbon signing.</div>
          </section>
          <section className="lp-panel b" id="ask">
            <h2>Ask</h2><p>Brief me, steps &amp; owners, talking points, or document analysis — with your Microsoft 365 context included automatically.</p>
            <div className="lp-mock">“Brief me on the Lisbon closing risks.” → Situation · Recommendation · Risks · Next decision.</div>
          </section>
          <section className="lp-panel c" id="drafts">
            <h2>Drafts</h2><p>Your own words, polished for the room: Board, Investor, Internal or Concise. Facts stay; filler goes.</p>
            <div className="lp-mock">Paste the remarks → get back remarks you’d actually say out loud.</div>
          </section>
          <section className="lp-panel d" id="connectors">
            <h2>Connectors</h2><p>The Microsoft 365 hub: every Graph API, its scope, the exact redirect URI, and the 5-step Entra wizard. Plus your AI key.</p>
            <div className="lp-mock">Mail.Read · Calendars.Read · Files.Read.All · Tasks.Read · Team.ReadBasic.All</div>
          </section>
        </div>

        <section className="lp-section" aria-labelledby="how-h">
          <h2 className="title" id="how-h">Connect two things. Then you’re in.</h2>
          <div className="lp-grid">
            <div className="lp-card"><h3>1 · Microsoft 365</h3><p>One-time Entra registration (5 tiny steps, copybuttons included), then “Continue with Microsoft.” Read-only Graph access to your QuadReal account.</p></div>
            <div className="lp-card"><h3>2 · AI API key</h3><p>NVIDIA NIM free key by default — or OpenAI / Azure OpenAI. Tested live in the app before saving; stored server-side only.</p></div>
            <div className="lp-card"><h3>Decisions &amp; Focus</h3><p>A week of decisions (To decide → In progress → Decided) and protected focus blocks with a session log. No streak-shaming.</p></div>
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
          <h2>Your next decision, in one place.</h2>
          <p style={{ fontSize: 18, opacity: .92 }}>Microsoft 365 + your AI key. About five minutes to set up, once.</p>
          <LandingCtas primaryLabel="Open in your browser" />
        </section>
      </main>

      <footer className="lp-footer">
        <p><strong style={{ color: "#fff" }}>QuadReal President AI</strong> — private executive workspace. Microsoft, Outlook, OneDrive, SharePoint, Teams and Microsoft Graph are trademarks of the Microsoft group. QuadReal is a trademark of QuadReal Property Group. Logos identify the integrations only.</p>
        <p><a href="/login">Log in</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · {" "}Microsoft 365 only — no Google services.</p>
      </footer>
    </>
  );
}
