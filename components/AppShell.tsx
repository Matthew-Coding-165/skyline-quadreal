"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Briefcase, CalendarRange, Clock, Home, Library, LogOut, Menu, PenLine, Settings as SettingsIcon, Sparkles, Plug, X } from "lucide-react";
import { useApp } from "./AppProvider";
import { BrandLogo } from "./BrandLogo";
import { ConnectGate } from "./ConnectGate";
import { InstallAppButton } from "./InstallAppButton";
import { MsIcon, type MsApp } from "./MsIcon";
import { initials } from "@/lib/format";

const CORE = [
  { href: "/app", label: "Today", icon: Home },
  { href: "/app/ask", label: "Ask", icon: Sparkles },
  { href: "/app/drafts", label: "Drafts", icon: PenLine },
  { href: "/app/decisions", label: "Decisions", icon: CalendarRange },
  { href: "/app/focus", label: "Focus", icon: Clock },
  { href: "/app/library", label: "Library", icon: Library },
];
const EXTRA = [
  { href: "/app/connectors", label: "Connectors", icon: Plug },
  { href: "/app/settings", label: "Settings", icon: SettingsIcon },
];
const OFFICE: { href: string; label: string; app: MsApp }[] = [
  { href: "/app/mail", label: "Mail · Outlook", app: "outlook" },
  { href: "/app/calendar", label: "Calendar", app: "calendar" },
  { href: "/app/files", label: "Files · OneDrive", app: "onedrive" },
  { href: "/app/todo", label: "To Do", app: "todo" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { data, loading, reload } = useApp();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  if (loading) return <main id="main" style={{ padding: 40 }}><p>Loading your briefing workspace…</p></main>;
  const user = data?.user;
  if (!user) {
    return (
      <main id="main" style={{ maxWidth: 620, margin: "0 auto", padding: "48px 18px" }}>
        <BrandLogo />
        <h1 style={{ color: "var(--accent2)" }}>Sign in to continue</h1>
        <p style={{ lineHeight: 1.6 }}>Use your own Microsoft account (personal = no employer approval), or preview the clearly labelled sample workspace.</p>
        <p><a className="btn primary" href="/login">Go to sign-in</a></p>
      </main>
    );
  }
  const needsGate = user.mode === "real" && (!user.microsoftConnected || !data?.config?.aiConfigured);
  if (needsGate) return <ConnectGate />;

  const linkCls = (href: string) => ({
    display: "flex", alignItems: "center", gap: 10, padding: "11px 14px", borderRadius: 12, textDecoration: "none", fontWeight: 700, minHeight: 44,
    color: pathname === href ? "#fff" : "var(--mut)", background: pathname === href ? "var(--accent)" : "transparent", boxShadow: pathname === href ? "0 6px 18px rgba(59,111,224,.45), inset 0 1px 0 rgba(255,255,255,.4)" : undefined,
  } as React.CSSProperties);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "228px 1fr", minHeight: "100vh" }} className="shellgrid">
      <style>{`@media(max-width:860px){.shellgrid{grid-template-columns:1fr!important}.shellside{display:none!important}.shellbottom{display:flex!important}}`}</style>
      <aside className="shellside" style={{ background: "rgba(8,11,20,.45)", backdropFilter: "blur(22px) saturate(160%)", WebkitBackdropFilter: "blur(22px) saturate(160%)", borderRight: "1px solid rgba(255,255,255,.10)", padding: 16, position: "sticky", top: 0, height: "100vh", overflowY: "auto" }} aria-label="Workspace">
        <Link href="/app" aria-label="Skyline home"><BrandLogo /></Link>
        <nav style={{ display: "grid", gap: 4, marginTop: 22 }} aria-label="Primary">
          {CORE.map((i) => { const Icon = i.icon; return <Link key={i.href} href={i.href} style={linkCls(i.href)}><Icon size={19} />{i.label}</Link>; })}
        </nav>
        
        <p style={{ margin: "20px 6px 6px", fontSize: 10.5, fontWeight: 800, letterSpacing: ".16em", color: "var(--mut)" }}>MICROSOFT 365</p>
        <nav style={{ display: "grid", gap: 4 }} aria-label="Microsoft 365">
          {OFFICE.map((i) => <Link key={i.href} href={i.href} style={linkCls(i.href)}><MsIcon name={i.app} size={22} />{i.label}</Link>)}
        </nav>
        <nav style={{ display: "grid", gap: 4, marginTop: 14 }} aria-label="Account">
          {EXTRA.map((i) => { const Icon = i.icon; return <Link key={i.href} href={i.href} style={linkCls(i.href)}><Icon size={19} />{i.label}</Link>; })}
        </nav>
        <div style={{ marginTop: 22, borderTop: "1px solid var(--line)", paddingTop: 14 }}>
          <p style={{ margin: "0 0 8px", fontWeight: 700, fontSize: 14 }}>{user.name}</p>
          <a className="btn ghost small" href="/api/auth/logout"><LogOut size={16} /> Sign out</a>
        </div>
      </aside>

      <div>
        <header style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 18px", background: "rgba(6,9,18,.5)", backdropFilter: "blur(20px) saturate(160%)", WebkitBackdropFilter: "blur(20px) saturate(160%)", borderBottom: "1px solid rgba(255,255,255,.10)", position: "sticky", top: 0, zIndex: 5 }}>
          <div style={{ marginRight: "auto", display: "flex", alignItems: "center", gap: 8 }}>
            <Briefcase size={18} color="var(--accent2)" />
            <strong style={{ color: "var(--accent2)" }}>President’s Workspace</strong>
            {user.isDemo && <span className="tag warn">Sample preview — not connected</span>}
            {!user.isDemo && user.microsoftConnected && <span className="tag ok">Microsoft 365 connected</span>}
          </div>
          <InstallAppButton compact />
          <div style={{ position: "relative" }} ref={menuRef}>
            <button type="button" className="btn ghost small" onClick={() => setMenuOpen(!menuOpen)} aria-haspopup="menu" aria-expanded={menuOpen} aria-label="Account menu">
              <span aria-hidden style={{ fontWeight: 800 }}>{initials(user.name)}</span>{menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
            {menuOpen && (
              <div role="menu" style={{ position: "absolute", right: 0, top: 48, background: "rgba(12,17,30,.92)", backdropFilter: "blur(22px)", border: "1px solid rgba(255,255,255,.16)", borderRadius: 18, padding: 8, minWidth: 220, boxShadow: "0 20px 50px rgba(0,0,0,.55)" }}>
                {OFFICE.map((i) => <Link key={i.href} role="menuitem" href={i.href} onClick={() => setMenuOpen(false)} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 12px", borderRadius: 10, textDecoration: "none", fontWeight: 700, color: "var(--ink)", minHeight: 44 }}><MsIcon name={i.app} size={22} />{i.label}</Link>)}
                {EXTRA.map((i) => { const Icon = i.icon; return <Link key={i.href} role="menuitem" href={i.href} onClick={() => setMenuOpen(false)} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 12px", borderRadius: 10, textDecoration: "none", fontWeight: 700, color: "var(--ink)", minHeight: 44 }}><Icon size={18} />{i.label}</Link>; })}
                <a role="menuitem" href="/api/auth/logout" style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 12px", borderRadius: 10, textDecoration: "none", fontWeight: 700, color: "var(--ink)", minHeight: 44 }}><LogOut size={18} />Sign out</a>
              </div>
            )}
          </div>
        </header>
        {user.isDemo && (
          <div role="status" style={{ background: "rgba(255,190,60,.14)", color: "#FFD28A", padding: "10px 18px", fontWeight: 700, borderBottom: "1px solid rgba(255,190,60,.3)" }}>
            Sample preview — not connected. Sample figures and mail are illustrative only; connect Microsoft 365 + an AI key for your real workspace. <a href="/app/connectors">Connect now</a>
          </div>
        )}
        <div style={{ padding: "22px 18px 90px", maxWidth: 1180, margin: "0 auto" }}>{children}</div>
        <nav className="shellbottom" aria-label="Mobile" style={{ display: "none", position: "fixed", left: 0, right: 0, bottom: 0, background: "rgba(6,9,18,.75)", backdropFilter: "blur(20px)", borderTop: "1px solid rgba(255,255,255,.12)", zIndex: 6, justifyContent: "space-around", padding: "6px 2px calc(6px + env(safe-area-inset-bottom))" }}>
          {[CORE[0], CORE[1], CORE[2], CORE[3], CORE[5]].map((i) => { const Icon = i.icon; const active = pathname === i.href; return (
            <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, textDecoration: "none", fontSize: 11, fontWeight: 700, color: active ? "var(--accent2)" : "var(--mut)", padding: "6px 8px", minWidth: 52 }}>
              <Icon size={21} />{i.label}
            </Link> ); })}
        </nav>
      </div>
    </div>
  );
}
