import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "2-Bit Engineering — Web solutions built from the bits up";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #06091a 0%, #0a1535 50%, #06091a 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "80px",
          gap: "0px",
        }}
      >
        {/* Glow accent */}
        <div
          style={{
            position: "absolute",
            top: "160px",
            width: "600px",
            height: "200px",
            background: "radial-gradient(ellipse, rgba(59,130,246,0.25) 0%, transparent 70%)",
            borderRadius: "50%",
          }}
        />

        <div
          style={{
            fontSize: 22,
            fontWeight: 600,
            color: "#60a5fa",
            letterSpacing: "4px",
            textTransform: "uppercase",
            marginBottom: "24px",
          }}
        >
          2-Bit Engineering
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 68,
            fontWeight: 800,
            color: "white",
            letterSpacing: "-2px",
            textAlign: "center",
            lineHeight: 1.1,
            marginBottom: "28px",
          }}
        >
          Web solutions built
          <br />
          from the bits up.
        </div>

        <div
          style={{
            fontSize: 26,
            color: "rgba(255,255,255,0.55)",
            textAlign: "center",
            maxWidth: "700px",
          }}
        >
          Next.js · TypeScript · PostgreSQL · Production-ready
        </div>

        <div
          style={{
            position: "absolute",
            bottom: "48px",
            fontSize: 20,
            color: "rgba(255,255,255,0.35)",
            letterSpacing: "1px",
          }}
        >
          2bitengineering.com
        </div>
      </div>
    ),
    { ...size },
  );
}
