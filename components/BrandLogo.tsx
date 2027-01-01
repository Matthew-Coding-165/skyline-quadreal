export function BrandLogo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={light ? "/logos/quadrant-flat-white.png" : "/logos/quadrant-flat-blue.png"} alt="" width={34} height={34} style={{ objectFit: "contain", filter: light ? undefined : "sepia(.35) saturate(2.2) hue-rotate(8deg)" }} />
      {!compact && (
        <span style={{ lineHeight: 1.1 }}>
          <span style={{ display: "block", fontFamily: "Georgia,'Times New Roman',serif", fontWeight: 600, fontSize: 21, letterSpacing: ".01em", color: light ? "#F7F2E9" : "var(--accent2)" }}>Skyline</span>
          <span style={{ display: "block", fontSize: 9.5, letterSpacing: ".18em", fontWeight: 700, color: light ? "rgba(247,242,233,.75)" : "var(--mut)" }}>QUADREAL PRESIDENT&rsquo;S DESK</span>
        </span>
      )}
    </span>
  );
}
