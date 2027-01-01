import { getAiRuntime } from "./ai";
import { getMicrosoftCredentials } from "./microsoft";
import type { ClientConfig, User, UserPublic } from "./types";

type HeaderBag = { get(name: string): string | null };

export function getAppUrl(req?: Request): string {
  const fromEnv = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL)?.trim().replace(/\/+$/, "");
  if (fromEnv) return fromEnv;
  if (!req) return "http://localhost:3000";
  const h = req.headers as HeaderBag;
  const first = (v: string | null) => v?.split(",")[0]?.trim() || "";
  const host = first(h.get("x-forwarded-host")) || first(h.get("host"));
  if (!host) { try { return new URL(req.url).origin; } catch { return "http://localhost:3000"; } }
  const isLocal = /^(localhost|127\.|\[::1\])/i.test(host);
  let proto = first(h.get("x-forwarded-proto"));
  if (!proto) { try { proto = new URL(req.url).protocol.replace(":", ""); } catch { proto = "https"; } }
  if (isLocal) proto = "http";
  return `${proto || "https"}://${host}`;
}

export function getClientConfig(req?: Request): ClientConfig {
  const ai = getAiRuntime();
  const ms = getMicrosoftCredentials();
  return {
    microsoftConfigured: ms.configured,
    microsoftCredentialSource: ms.source,
    aiConfigured: ai.configured,
    aiKeySource: ai.source,
    aiProviderLabel: ai.label,
    aiModel: ai.configured ? ai.model : "",
    appUrl: getAppUrl(req),
  };
}

export const toPublicUser = (u: User): UserPublic => ({
  id: u.id, name: u.name, email: u.email, title: u.title, mode: u.mode, isDemo: u.mode === "demo",
  microsoftConnected: Boolean(u.microsoft), microsoftEmail: u.microsoft?.email,
  aiUsesDate: u.aiUsesDate, aiUsesCount: u.aiUsesCount,
  draftUsesDate: u.draftUsesDate, draftUsesCount: u.draftUsesCount,
});
