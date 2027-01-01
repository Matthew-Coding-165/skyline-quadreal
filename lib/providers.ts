/** Client-safe Microsoft 365 catalog for the Connectors hub. Microsoft only — no other providers. */
export type ProviderApi = { name: string; scope: string; blurb: string };
export type Provider = { id: string; name: string; auth: string; blurb: string; apis: ProviderApi[] };

export const MICROSOFT_PROVIDER: Provider = {
  id: "microsoft",
  name: "Microsoft 365",
  auth: "OAuth 2.0 · Microsoft Entra ID · Microsoft Graph (read-only)",
  blurb: "Outlook mail, Calendar, OneDrive & SharePoint files, Microsoft To Do, and Teams profile — read-only, delegated to the account you sign in with. Personal accounts need no employer approval; work tenants may require IT admin consent. Disconnect any time.",
  apis: [
    { name: "Outlook Mail", scope: "Mail.Read", blurb: "Recent inbox → Today briefing and Ask context." },
    { name: "Calendar", scope: "Calendars.Read", blurb: "Upcoming meetings and holds for the next 7 days." },
    { name: "OneDrive & SharePoint Files", scope: "Files.Read.All", blurb: "Recent documents (Board packs, capital plans, closing files)." },
    { name: "Microsoft To Do / Planner tasks", scope: "Tasks.Read", blurb: "Your task lists feed the Decisions week view." },
    { name: "Teams (profile)", scope: "Team.ReadBasic.All", blurb: "Basic team membership for context." },
    { name: "Account (who you are)", scope: "User.Read + openid/profile/email", blurb: "Sign-in identity from Entra ID." },
  ],
};

export const AI_PROVIDER: Provider = {
  id: "ai",
  name: "AI API key",
  auth: "API key · tested live before saving · stored server-side, never sent back to the browser",
  blurb: "Powers Ask, Drafts and briefings. NVIDIA NIM free developer key is the default (the default free developer key); any OpenAI-compatible endpoint works, including Azure OpenAI.",
  apis: [
    { name: "NVIDIA NIM (default)", scope: "nvapi-… key", blurb: "Free developer API · text model nvidia/nemotron-3-ultra-550b-a55b." },
    { name: "OpenAI-compatible / Azure OpenAI", scope: "API key + base URL + model", blurb: "Paste the endpoint and model used by your IT team." },
  ],
};
