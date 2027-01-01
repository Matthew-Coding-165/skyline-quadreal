"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Briefing, ClientConfig, ConnectorData, FocusSession, Task, UserPublic } from "@/lib/types";

export type MeData = {
  user: UserPublic | null;
  config: ClientConfig | null;
  tasks: Task[];
  briefings: Briefing[];
  focusSessions: FocusSession[];
  connectors: ConnectorData | null;
};

const Ctx = createContext<{ data: MeData | null; loading: boolean; reload: () => Promise<void> }>({
  data: null, loading: true, reload: async () => {},
});
export const useApp = () => useContext(Ctx);

export async function api(path: string, init?: RequestInit) {
  const res = await fetch(path, { headers: { "content-type": "application/json", ...(init?.headers || {}) }, ...init });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j?.error?.message || `Request failed (${res.status})`);
  return j;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<MeData | null>(null);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    try {
      const r = await fetch("/api/me");
      setData(await r.json());
    } catch { setData({ user: null, config: null, tasks: [], briefings: [], focusSessions: [], connectors: null }); }
    setLoading(false);
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return <Ctx.Provider value={{ data, loading, reload }}>{children}</Ctx.Provider>;
}
