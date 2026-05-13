import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          background: "linear-gradient(135deg, #0a1a2c 0%, #0e2a48 100%)",
          borderRadius: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "2px solid rgba(14,143,207,0.5)",
        }}
      >
        <span
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: "#0e8fcf",
            letterSpacing: "-4px",
            fontFamily: "sans-serif",
          }}
        >
          2B
        </span>
      </div>
    ),
    { ...size },
  );
}
