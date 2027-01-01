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
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#1E3329", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('skyline_theme');if(t){var m={brass:['#B07D2B','#1E3329','#14231C'],ink:['#8C2F39','#232323','#141414'],harbour:['#0E6E6E','#173A3A','#0F2B2B'],midnight:['#4974FF','#173073','#0E2156']}[t];if(m){var r=document.documentElement.style;r.setProperty('--accent',m[0]);r.setProperty('--accent2',m[1]);r.setProperty('--deep',m[2]);}}}catch(e){}` }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to main content</a>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
