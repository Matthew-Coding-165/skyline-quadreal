import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./landing.css";
import { PwaRegister } from "@/components/PwaRegister";

const title = "QuadReal President AI — Never wonder what's next.";
const description =
  "The private executive briefing workspace for the President of QuadReal Property Group. Connect Microsoft 365 (Outlook, Calendar, OneDrive/SharePoint, Teams, Tasks) and your AI API key, then get one clear next decision, board-ready briefs and polished drafts. Microsoft only — no Google services.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  title, description,
  keywords: ["QuadReal President AI", "QuadReal Property Group", "executive briefing", "Microsoft 365 executive assistant", "Microsoft Graph", "president briefing"],
  openGraph: { title, description, type: "website", images: ["/og.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#173073", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('qrpresident_theme');if(t){var m={midnight:['#4974FF','#173073','#0E2156'],qrblue:['#2F5BFF','#4974FF','#173073'],harbour:['#0E7C86','#173073','#0B2B4A'],plum:['#7A4FA3','#173073','#241040']}[t];if(m){var r=document.documentElement.style;r.setProperty('--accent',m[0]);r.setProperty('--accent2',m[1]);r.setProperty('--deep',m[2]);}}}catch(e){}` }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to main content</a>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
