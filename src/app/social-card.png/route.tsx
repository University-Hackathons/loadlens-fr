import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "flex-start",
        padding: "96px",
        background: "linear-gradient(135deg, #071b53, #1447e6)",
        color: "white",
      }}
    >
      <div style={{ fontSize: 118, fontWeight: 700 }}>LoadLens</div>
      <div style={{ fontSize: 42, marginTop: 18 }}>
        Training load and recovery
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
