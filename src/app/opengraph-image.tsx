import { ImageResponse } from "next/og";
import { COLORS, SquareGrid, loadOgAssets } from "@/lib/og";
import type { Square } from "@/lib/card";

export const alt = "Collegian.io: name the college every athlete played for. New puzzle daily.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// A sample grid that reads as "mostly right, one slipped" at a glance.
const SAMPLE: Square[] = "ggggggggyggxgyx".split("") as Square[];

export default async function OpengraphImage() {
  const { fonts, logoHorizontal } = await loadOgAssets();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 80px",
          background: `linear-gradient(180deg, ${COLORS.night} 0%, #0b0b14 100%)`,
          color: COLORS.bone,
          fontFamily: "Body",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoHorizontal} width={600} height={148} alt="" />
          <div style={{ fontFamily: "Pixel", fontSize: 34, lineHeight: 1.5, marginTop: 44 }}>NAME THE SCHOOL.</div>
          <div style={{ fontSize: 46, lineHeight: 1.1, marginTop: 18 }}>
            An athlete appears. Type the college they played for. Climb from Orientation to Valedictorian.
          </div>
          <div style={{ fontFamily: "Pixel", fontSize: 20, color: COLORS.maize, marginTop: 34 }}>
            NEW PUZZLE DAILY AT MIDNIGHT ET
          </div>
        </div>
        <div
          style={{
            display: "flex",
            padding: 28,
            background: COLORS.paper,
            border: `6px solid ${COLORS.ink}`,
            boxShadow: `10px 10px 0 ${COLORS.maize}`,
          }}
        >
          <SquareGrid squares={SAMPLE} size={72} gap={12} />
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
