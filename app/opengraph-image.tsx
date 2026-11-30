import { ImageResponse } from "next/og";

export const alt = "Preflight: check any Celo agent before you pay it or plug it in.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ROWS = ["Who is it", "Can it be stopped", "Has anyone real paid it"];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f6f3ec",
          color: "#1c1915",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 36, fontWeight: 700 }}>Preflight</div>
          <div style={{ fontSize: 64, fontWeight: 600, lineHeight: 1.15, marginTop: 28, maxWidth: 980 }}>
            Check any Celo agent before you pay it or plug it in.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", borderTop: "2px solid #d9d3c7", paddingTop: 24 }}>
          {ROWS.map((row) => (
            <div key={row} style={{ display: "flex", alignItems: "center", fontSize: 32, marginTop: 10 }}>
              <div style={{ width: 16, height: 16, borderRadius: 8, background: "#1c1915", marginRight: 18 }} />
              {row}
            </div>
          ))}
          <div style={{ fontSize: 24, color: "#5c564c", marginTop: 24 }}>
            Celo mainnet. ERC-8004 identity, Altana Keystore, 30 days of payments.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
