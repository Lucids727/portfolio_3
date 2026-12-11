import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(135deg, #FAF7F8 0%, #FDEFF3 60%, #F6C2D0 100%)",
          color: "#1A1517",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: "24px",
            color: "#B83E64",
            letterSpacing: "0.14em",
          }}
        >
          <span>桜 · HO CHI MINH CITY, VIETNAM</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              fontSize: "112px",
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: "-0.04em",
            }}
          >
            <span>{siteConfig.handle}</span>
            <span style={{ color: "#E06C8E" }}>.</span>
          </div>
          <div
            style={{
              fontSize: "34px",
              color: "#5C4F54",
              maxWidth: "900px",
              lineHeight: 1.3,
            }}
          >
            {siteConfig.oneLiner}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "22px",
            color: "#B83E64",
          }}
        >
          <span>uit ce &apos;29 · c/c++ · fpga &amp; ic design</span>
          <span>ielts 7.5 · @lucids727</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
