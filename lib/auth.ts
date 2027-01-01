import { cookies } from "next/headers";
import { DEMO_USER, demoTasks } from "./demo";
import { todayKey } from "./format";
import { newId, readStore, updateStore } from "./store";
import type { User } from "./types";

export const SESSION_COOKIE = "qrpresident_session";
export const OAUTH_STATE_COOKIE = "qrpresident_oauth_state";
const MAX_AGE = 60 * 60 * 24 * 30;
const opts = (maxAge: number) => ({ httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge });

export async function setSessionCookie(id: string) { (await cookies()).set(SESSION_COOKIE, id, opts(MAX_AGE)); }
export async function setStateCookie(v: string) { (await cookies()).set(OAUTH_STATE_COOKIE, v, opts(600)); }
export async function clearAuthCookies() {
  const j = await cookies();
  j.set(SESSION_COOKIE, "", opts(0)); j.set(OAUTH_STATE_COOKIE, "", opts(0));
}
export async function getStateCookie() { return (await cookies()).get(OAUTH_STATE_COOKIE)?.value || ""; }

export async function getCurrentUser(): Promise<User | null> {
  const sid = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!sid) return null;
  const store = readStore();
  const uid = store.sessions[sid];
  return store.users.find((u) => u.id === uid) || null;
}

export async function requireUser(): Promise<User> {
  const u = await getCurrentUser();
  if (!u) throw new Error("NOT_SIGNED_IN");
  return u;
}

export function upsertMicrosoftUser(info: { email: string; name?: string; accessToken: string; refreshToken?: string; expiresAt?: number }): User {
  return updateStore((s) => {
    let u = s.users.find((x) => x.email.toLowerCase() === info.email.toLowerCase() && x.mode === "real");
    if (!u) {
      u = { id: newId("user"), name: info.name || info.email.split("@")[0], email: info.email, title: "President, QuadReal Property Group", mode: "real", aiUsesDate: todayKey(), aiUsesCount: 0, draftUsesDate: todayKey(), draftUsesCount: 0, createdAt: new Date().toISOString() };
      s.users.push(u);
    }
    u.microsoft = { email: info.email, name: info.name, accessToken: info.accessToken, refreshToken: info.refreshToken, expiresAt: info.expiresAt, connectedAt: new Date().toISOString() };
    if (info.name) u.name = info.name;
    return u;
  });
}

export function getOrCreateDemoUser(): User {
  return updateStore((s) => {
    let u = s.users.find((x) => x.email === DEMO_USER.email);
    if (!u) {
      u = { id: newId("user"), name: DEMO_USER.name, email: DEMO_USER.email, title: DEMO_USER.title, mode: "demo", aiUsesDate: todayKey(), aiUsesCount: 0, draftUsesDate: todayKey(), draftUsesCount: 0, createdAt: new Date().toISOString() };
      s.users.push(u);
      s.tasks.push(...demoTasks(u.id));
    }
    return u;
  });
}

export function createSession(userId: string): string {
  const sid = newId("sess") + crypto.randomUUID().replace(/-/g, "");
  updateStore((s) => { s.sessions[sid] = userId; });
  return sid;
}

export async function destroySession() {
  const sid = (await cookies()).get(SESSION_COOKIE)?.value;
  if (sid) updateStore((s) => { delete s.sessions[sid]; });
}

export function rollDaily(u: User): boolean {
  const t = todayKey(); let changed = false;
  if (u.aiUsesDate !== t) { u.aiUsesDate = t; u.aiUsesCount = 0; changed = true; }
  if (u.draftUsesDate !== t) { u.draftUsesDate = t; u.draftUsesCount = 0; changed = true; }
  return changed;
}
