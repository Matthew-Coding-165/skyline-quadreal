import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./landing.css";
import { PwaRegister } from "@/components/PwaRegister";

const title = "Skyline — Read the skyline. Run the meeting.";
const description =
  "The private executive briefing workspace for the President of QuadReal Property Group. Connect Microsoft 365 (Outlook, Calendar, OneDrive/SharePoint, Teams, Tasks) and your AI API key, then get one clear next decision, board-ready briefs and polished drafts. Microsoft only — no Google services.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  title, description,
  keywords: ["Skyline", "QuadReal Property Group", "executive briefing", "Microsoft 365 executive assistant", "Microsoft Graph", "president briefing"],
  openGraph: { title, description, type: "website", images: ["/og.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/icons/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#04060B", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('skyline_theme');if(t){var m={sapphire:['#5B8CFF','#A9C6FF','#060A18'],cyan:['#38BDF8','#A5E7FF','#04121C'],violet:['#8B7CFF','#C4B8FF','#0B0818'],azure:['#3B82F6','#93C5FD','#050B1A']}[t];if(m){var r=document.documentElement.style;r.setProperty('--accent',m[0]);r.setProperty('--accent2',m[1]);r.setProperty('--deep',m[2]);}}}catch(e){}` }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to main content</a>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
