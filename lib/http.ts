import { NextResponse } from "next/server";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const fail = (code: string, message: string, status = 400) => json({ error: { code, message } }, status);

export async function readJson<T = any>(req: Request): Promise<T> {
  try { return (await req.json()) as T; } catch { return {} as T; }
}

/** Owner-only setup pages: if SETUP_TOKEN is set, setup calls must present it. */
export function setupAllowed(req: Request): boolean {
  const token = process.env.SETUP_TOKEN;
  if (!token) return true;
  const presented = req.headers.get("x-setup-token") || new URL(req.url).searchParams.get("setupToken") || "";
  return presented === token;
}
