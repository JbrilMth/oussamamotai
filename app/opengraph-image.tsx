import { ImageResponse } from "next/og";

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
          backgroundColor: "#070707",
          color: "#F5F3EE",
          padding: "64px 72px",
          border: "1px solid #262629",
          backgroundImage:
            "radial-gradient(circle at 75% 78%, rgba(216, 22, 54, 0.34), rgba(78, 9, 20, 0.28) 38%, rgba(7, 7, 7, 0) 70%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #262629",
            paddingBottom: "24px",
          }}
        >
          <span
            style={{
              fontSize: 20,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#D81636",
              fontWeight: 700,
            }}
          >
            Websites · Stores · Custom Platforms
          </span>
          <span
            style={{
              fontSize: 18,
              color: "#B7B7B7",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            Full-Stack Web Developer
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 96,
              fontWeight: 800,
              lineHeight: 0.96,
              letterSpacing: "-0.02em",
              color: "#F5F3EE",
            }}
          >
            OUSSAMA 莫泰
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: "#B7B7B7",
              maxWidth: "840px",
            }}
          >
            I build websites, stores, and platforms around how people actually
            use them.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            fontSize: 18,
            color: "#B7B7B7",
            borderTop: "1px solid #262629",
            paddingTop: "20px",
          }}
        >
          <span style={{ color: "#D81636" }}>Next.js</span>
          <span>TypeScript</span>
          <span>Python</span>
          <span>C#</span>
          <span>PostgreSQL</span>
          <span>MySQL</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
