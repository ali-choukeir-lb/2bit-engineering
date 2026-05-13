import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "linear-gradient(135deg, #0a1a2c 0%, #0e2a48 100%)",
          borderRadius: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid rgba(14,143,207,0.6)",
        }}
      >
        <span
          style={{
            fontSize: 14,
            fontWeight: 800,
            color: "#0e8fcf",
            letterSpacing: "-1px",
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
