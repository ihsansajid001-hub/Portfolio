import { ImageResponse } from "next/og";
import { site } from "@/content/site";

// The preview card shown when the site's link is shared (LinkedIn, WhatsApp, X…)
export const alt = `${site.firstName} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// A scatter of "sand grains" in the shape of a lightning bolt, drawn as dots
function grains() {
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const bolt = [
    [880, 90], [1010, 90], [950, 270], [1060, 270], [860, 540], [920, 330], [820, 330],
  ];
  const inside = (x: number, y: number) => {
    let c = false;
    for (let i = 0, j = bolt.length - 1; i < bolt.length; j = i++) {
      const [xi, yi] = bolt[i], [xj, yj] = bolt[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  const dots: { x: number; y: number; o: number; d: number }[] = [];
  while (dots.length < 900) {
    const x = 760 + r() * 360, y = 60 + r() * 520;
    const hit = inside(x, y);
    if (hit || r() < 0.06) dots.push({ x, y, o: hit ? 0.35 + r() * 0.65 : 0.15 + r() * 0.25, d: r() < 0.15 ? 4 : 2.5 });
  }
  return dots;
}

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "radial-gradient(60% 80% at 75% 45%, #16233a 0%, #0a0f18 45%, #04060b 100%)",
          color: "#eef1f5",
          fontFamily: "sans-serif",
        }}
      >
        {grains().map((g, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: g.x,
              top: g.y,
              width: g.d,
              height: g.d,
              borderRadius: g.d,
              background: i % 7 === 0 ? "#7c9fd2" : "#c9d4e3",
              opacity: g.o,
            }}
          />
        ))}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", width: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#8aaad6", letterSpacing: 1 }}>
            <div style={{ width: 10, height: 10, background: "#8aaad6" }} />
            PORTFOLIO
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, lineHeight: 1, letterSpacing: -3 }}>{site.firstName}</div>
            <div style={{ fontSize: 40, lineHeight: 1.2, marginTop: 22, color: "#9aa4b2", letterSpacing: -1 }}>
              I build software that holds its shape.
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#76808f" }}>Full-stack · Applied AI · Secure systems</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
