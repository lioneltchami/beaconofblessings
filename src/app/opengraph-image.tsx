import { ImageResponse } from "next/og";
import { siteConfig } from "@/data/site";

export const runtime = "edge";
export const alt = `${siteConfig.legalName}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OGImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: 88,
        borderBottom: "14px solid #FFA000",
        backgroundColor: "#07343A",
        color: "#FBF8F1",
      }}
    >
      <div style={{ display: "flex", fontSize: 78, fontWeight: 700 }}>
        {siteConfig.name}
      </div>
      <div style={{ display: "flex", fontSize: 30, marginTop: 12 }}>
        Charity Initiative
      </div>
      <div style={{ display: "flex", fontSize: 42, marginTop: 52, color: "#FFA000" }}>
        {siteConfig.tagline}
      </div>
    </div>,
    size,
  );
}
