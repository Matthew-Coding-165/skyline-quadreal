export function BrandLogo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/favicon.svg" alt="" width={36} height={36} style={{ objectFit: "contain" }} />
      {!compact && (
        <span style={{ lineHeight: 1.1 }}>
          <span style={{ display: "block", fontWeight: 800, fontSize: 20, letterSpacing: "-.02em", color: light ? "#fff" : "#fff" }}>Skyline</span>
          <span style={{ display: "block", fontSize: 9.5, letterSpacing: ".18em", fontWeight: 700, color: light ? "rgba(237,242,255,.7)" : "var(--mut)" }}>QUADREAL PRESIDENT&rsquo;S DESK</span>
        </span>
      )}
    </span>
  );
}
