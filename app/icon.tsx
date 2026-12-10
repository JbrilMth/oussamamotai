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
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#070707",
          border: "2px solid #D81636",
          color: "#F5F3EE",
          fontSize: 18,
          fontWeight: 800,
        }}
      >
        O
      </div>
    ),
    { ...size }
  );
}
