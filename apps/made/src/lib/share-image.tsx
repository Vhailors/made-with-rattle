import { ImageResponse } from "next/og";

import { seal } from "@rattle/catalogue/seal";

export const shareSize = { width: 1200, height: 630 };

export function shareImage({ slug, kicker, title, line }: { slug: string; kicker: string; title: string; line: string }) {
  const paths = seal(slug, 0.6);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path d="${paths.rings}" fill="none" stroke="#1e6a45" stroke-width=".7"/><path d="${paths.band}" fill="none" stroke="#1e6a45" stroke-opacity=".6" stroke-width=".45"/><path d="${paths.rosette}" fill="none" stroke="#1e6a45" stroke-opacity=".55" stroke-width=".35"/></svg>`;
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f4efe4",
          color: "#1c1a16",
          padding: 64,
          border: "18px solid #1c1a16",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 680 }}>
          <div style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#1e6a45" }}>{kicker}</div>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.02, marginTop: 18 }}>{title}</div>
          <div style={{ fontSize: 32, marginTop: 24, color: "#4a4438" }}>{line}</div>
          <div style={{ fontSize: 26, marginTop: 40 }}>made with rattle · unofficial</div>
        </div>
        <img src={src} width={380} height={380} alt="" />
      </div>
    ),
    shareSize,
  );
}
