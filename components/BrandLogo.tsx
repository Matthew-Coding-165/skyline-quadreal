export function BrandLogo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={light ? "/logos/quadrant-flat-white.png" : "/logos/quadrant-flat-blue.png"} alt="" width={34} height={34} style={{ objectFit: "contain" }} />
      {!compact && (
        <span style={{ lineHeight: 1.1 }}>
          <span style={{ display: "block", fontWeight: 800, fontSize: 17, letterSpacing: ".02em", color: light ? "#fff" : "var(--accent2)" }}>QUADREAL</span>
          <span style={{ display: "block", fontSize: 10.5, letterSpacing: ".14em", fontWeight: 700, color: light ? "rgba(255,255,255,.75)" : "var(--mut)" }}>PRESIDENT AI</span>
        </span>
      )}
    </span>
  );
}
