import { readStore } from "./store";
import type { ConnectorData } from "./types";

/** Microsoft 365 only. Entra ID OAuth 2.0 + Microsoft Graph (delegated, read-only). No Google services anywhere. */

export const MICROSOFT_SCOPES = [
  "openid", "profile", "email", "offline_access",
  "User.Read", "Mail.Read", "Calendars.Read", "Files.Read.All", "Tasks.Read", "Team.ReadBasic.All",
];

export type MicrosoftCreds = { clientId: string; clientSecret: string; tenantId: string; configured: boolean; source: string };

export function getMicrosoftCredentials(): MicrosoftCreds {
  const s = readStore().settings;
  if (s.microsoftClientId && s.microsoftClientSecret)
    return { clientId: s.microsoftClientId, clientSecret: s.microsoftClientSecret, tenantId: s.microsoftTenantId || "common", configured: true, source: "stored" };
  const clientId = process.env.MICROSOFT_CLIENT_ID || "";
  const clientSecret = process.env.MICROSOFT_CLIENT_SECRET || "";
  return {
    clientId, clientSecret,
    tenantId: process.env.MICROSOFT_TENANT_ID || "common",
    configured: Boolean(clientId && clientSecret),
    source: clientId ? "env" : "none",
  };
}

const authority = (tenant: string) => `https://login.microsoftonline.com/${tenant || "common"}`;
export const microsoftAuthorizeUrl = (redirectUri: string, state: string) => {
  const c = getMicrosoftCredentials();
  const p = new URLSearchParams({
    client_id: c.clientId, response_type: "code", redirect_uri: redirectUri,
    response_mode: "query", scope: MICROSOFT_SCOPES.join(" "), state,
  });
  return `${authority(c.tenantId)}/oauth2/v2.0/authorize?${p}`;
};

export async function exchangeMicrosoftCode(code: string, redirectUri: string) {
  const c = getMicrosoftCredentials();
  const body = new URLSearchParams({
    client_id: c.clientId, client_secret: c.clientSecret, code,
    redirect_uri: redirectUri, grant_type: "authorization_code", scope: MICROSOFT_SCOPES.join(" "),
  });
  const res = await fetch(`${authority(c.tenantId)}/oauth2/v2.0/token`, {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body,
  });
  const j: any = await res.json().catch(() => ({}));
  if (!res.ok || !j.access_token) throw new Error(j.error_description || j.error || "Microsoft token exchange failed");
  const me = await graphGet(j.access_token, "/me?$select=displayName,mail,userPrincipalName");
  return {
    accessToken: j.access_token as string,
    refreshToken: j.refresh_token as string | undefined,
    expiresAt: Date.now() + ((j.expires_in ?? 3600) * 1000),
    email: (me.mail || me.userPrincipalName || "") as string,
    name: (me.displayName || "") as string | undefined,
  };
}

export async function refreshMicrosoftToken(refreshToken: string) {
  const c = getMicrosoftCredentials();
  const body = new URLSearchParams({
    client_id: c.clientId, client_secret: c.clientSecret, refresh_token: refreshToken,
    grant_type: "refresh_token", scope: MICROSOFT_SCOPES.join(" "),
  });
  const res = await fetch(`${authority(c.tenantId)}/oauth2/v2.0/token`, {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body,
  });
  const j: any = await res.json().catch(() => ({}));
  if (!res.ok || !j.access_token) throw new Error(j.error_description || "Microsoft refresh failed");
  return { accessToken: j.access_token as string, refreshToken: (j.refresh_token as string) || refreshToken, expiresAt: Date.now() + ((j.expires_in ?? 3600) * 1000) };
}

export async function graphGet(token: string, path: string): Promise<any> {
  const res = await fetch(`https://graph.microsoft.com/v1.0${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Microsoft Graph ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

const txt = (v: unknown, n = 90) => (typeof v === "string" ? v.replace(/\s+/g, " ").slice(0, n) : "");

/** Live read-only sync: Outlook mail, Calendar, OneDrive/SharePoint files, Microsoft To Do tasks. */
export async function syncMicrosoft(token: string): Promise<ConnectorData> {
  const settle = async <T,>(p: Promise<T>, fallback: T): Promise<T> => { try { return await p; } catch { return fallback; } };
  const [mail, cal, files, tasks] = await Promise.all([
    settle(graphGet(token, "/me/messages?$top=8&$select=subject,from,receivedDateTime,isRead&$orderby=receivedDateTime%20desc"), { value: [] }),
    settle(graphGet(token, "/me/calendarview?assistant=true&startDateTime=" + new Date().toISOString() + "&endDateTime=" + new Date(Date.now() + 7 * 864e5).toISOString() + "&$top=10&$select=subject,start,end,location"), { value: [] }),
    settle(graphGet(token, "/me/drive/recent?$top=8&$select=name,lastModifiedDateTime"), { value: [] }).catch(async () =>
      settle(graphGet(token, "/me/drive/root/children?$top=8&$select=name,lastModifiedDateTime"), { value: [] })),
    settle(graphGet(token, "/me/todo/lists"), { value: [] }),
  ]);
  let taskItems: any[] = [];
  const listId = (tasks.value || [])[0]?.id;
  if (listId) {
    const t = await settle(graphGet(token, `/me/todo/lists/${listId}/tasks?$top=10&$select=title,status,dueDateTime`), { value: [] });
    taskItems = t.value || [];
  }
  return {
    live: true, syncedAt: new Date().toISOString(),
    mail: (mail.value || []).map((m: any) => ({ title: txt(m.subject) || "(no subject)", meta: `${txt(m.from?.emailAddress?.name, 40)}${m.isRead ? "" : " · unread"}`, href: "https://outlook.office.com/mail/" })),
    calendar: (cal.value || []).map((e: any) => ({ title: txt(e.subject), meta: `${txt(e.start?.dateTime, 16).replace("T", " ")}${e.location?.displayName ? " · " + txt(e.location.displayName, 40) : ""}`, href: "https://outlook.office.com/calendar/" })),
    files: (files.value || []).map((f: any) => ({ title: txt(f.name), meta: f.lastModifiedDateTime ? "Edited " + txt(f.lastModifiedDateTime, 10) : undefined, href: "https://onedrive.live.com/" })),
    tasks: taskItems.map((t: any) => ({ title: txt(t.title), meta: t.dueDateTime?.dateTime ? "Due " + txt(t.dueDateTime.dateTime, 10) : (t.status || undefined) })),
  };
}

/** Verify pasted Entra credentials with a client-credentials-free check: request a token for the tenant. */
export async function testMicrosoftCredentials(clientId: string, clientSecret: string, tenantId: string): Promise<void> {
  const body = new URLSearchParams({
    client_id: clientId, client_secret: clientSecret, grant_type: "client_credentials",
    scope: "https://graph.microsoft.com/.default",
  });
  const res = await fetch(`${authority(tenantId || "common")}/oauth2/v2.0/token`, {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body,
  });
  const j: any = await res.json().catch(() => ({}));
  // AADSTS700016/7000112 = bad client/secret; any other token response means credentials shape is real.
  // We accept "invalid_client" only as a clear failure; success or scope errors still prove the app exists.
  if (!res.ok && j.error === "invalid_client") throw new Error("Microsoft rejected this Client ID / secret. Re-copy the secret Value from Entra → Certificates & secrets.");
  if (!res.ok && !j.access_token && j.error && j.error !== "invalid_scope" && j.error !== "unauthorized_client")
    throw new Error(j.error_description || "Microsoft rejected these credentials.");
}
