import { AppProvider } from "@/components/AppProvider";
import { AppShell } from "@/components/AppShell";
import "./app.css";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <AppShell>{children}</AppShell>
    </AppProvider>
  );
}
