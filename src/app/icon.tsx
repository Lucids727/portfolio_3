import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "9999px",
          background: "#FAF7F8",
          border: "2px solid #E06C8E",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#B83E64",
          fontSize: "18px",
          fontWeight: 800,
          fontFamily: "sans-serif",
        }}
      >
        L
      </div>
    ),
    { ...size }
  );
}
