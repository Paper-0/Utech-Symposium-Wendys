import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

// PWA icon for the Crew app (generated, no image assets needed)
export function GET(req: NextRequest) {
  const size = req.nextUrl.searchParams.get("size") === "512" ? 512 : 192;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#e2203d", color: "white", fontSize: size * 0.3, fontWeight: 800, fontFamily: "sans-serif" }}>
        Crew
      </div>
    ),
    { width: size, height: size },
  );
}
