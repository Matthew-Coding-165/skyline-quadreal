export type MicrosoftAccount = {
  email: string; name?: string; accessToken?: string; refreshToken?: string; expiresAt?: number; connectedAt: string;
};
export type User = {
  id: string; name: string; email: string; title: string; mode: "real" | "demo";
  microsoft?: MicrosoftAccount;
  aiUsesDate: string; aiUsesCount: number; draftUsesDate: string; draftUsesCount: number; createdAt: string;
};
export type UserPublic = {
  id: string; name: string; email: string; title: string; mode: "real" | "demo"; isDemo: boolean;
  microsoftConnected: boolean; microsoftEmail?: string;
  aiUsesDate: string; aiUsesCount: number; draftUsesDate: string; draftUsesCount: number;
};
export type TaskStatus = "todo" | "doing" | "done";
export type Task = {
  id: string; userId: string; title: string; detail?: string; dueDate?: string;
  status: TaskStatus; source: "manual" | "microsoft" | "briefing"; createdAt: string;
};
export type AskMode = "brief" | "steps" | "talking" | "analyse";
export type Briefing = { id: string; userId: string; question: string; mode: AskMode; answer: string; highlights?: string[]; createdAt: string };
export type FocusSession = { id: string; userId: string; plannedMinutes: number; actualSeconds: number; label?: string; completed: boolean; createdAt: string };
export type ConnItem = { title: string; meta?: string; href?: string };
export type ConnectorData = { mail: ConnItem[]; calendar: ConnItem[]; files: ConnItem[]; tasks: ConnItem[]; syncedAt?: string; live?: boolean };
export type Settings = {
  microsoftClientId?: string; microsoftClientSecret?: string; microsoftTenantId?: string;
  aiApiKey?: string; aiBaseUrl?: string; aiModel?: string; aiVisionModel?: string;
};
export type Store = {
  users: User[]; sessions: Record<string, string>; tasks: Task[]; briefings: Briefing[];
  focusSessions: FocusSession[]; connectorCache: Record<string, ConnectorData>; settings: Settings;
};
export type ClientConfig = {
  microsoftConfigured: boolean; microsoftCredentialSource: string;
  aiConfigured: boolean; aiKeySource: string; aiProviderLabel: string; aiModel: string; appUrl: string;
};
