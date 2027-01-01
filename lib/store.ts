import fs from "node:fs";
import path from "node:path";
import type { Store } from "./types";

const DATA_DIR = process.env.QUADREAL_DATA_DIR || path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

export function emptyStore(): Store {
  return { users: [], sessions: {}, tasks: [], briefings: [], focusSessions: [], connectorCache: {}, settings: {} };
}

export function readStore(): Store {
  try {
    if (!fs.existsSync(STORE_PATH)) return emptyStore();
    const p = JSON.parse(fs.readFileSync(STORE_PATH, "utf8")) as Partial<Store>;
    return {
      users: p.users ?? [], sessions: p.sessions ?? {}, tasks: p.tasks ?? [],
      briefings: p.briefings ?? [], focusSessions: p.focusSessions ?? [],
      connectorCache: p.connectorCache ?? {}, settings: p.settings ?? {},
    };
  } catch (e) {
    console.error("[quadreal-president] store unreadable; starting fresh.", e);
    return emptyStore();
  }
}

export function writeStore(store: Store): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${STORE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), "utf8");
  fs.renameSync(tmp, STORE_PATH);
}

export function updateStore<T>(mutator: (s: Store) => T): T {
  const store = readStore();
  const r = mutator(store);
  writeStore(store);
  return r;
}

export const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
