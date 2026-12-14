import { ImageResponse } from "next/og";
import { COLORS, DuskSky, SquareGrid, loadOgAssets } from "@/lib/og";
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
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 80px",
          color: COLORS.bone,
          fontFamily: "Body",
        }}
      >
        <DuskSky width={size.width} height={size.height} bandsFrom={340} horizon={560} sun={{ x: 590, r: 128, step: 8 }} />
        <div style={{ display: "flex", flexDirection: "column", alignSelf: "flex-start", marginTop: 64 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoHorizontal} width={540} height={133} alt="" />
          <div style={{ fontFamily: "Pixel", fontSize: 34, lineHeight: 1.5, marginTop: 36 }}>NAME THE SCHOOL</div>
          <div style={{ fontFamily: "Pixel", fontSize: 20, color: COLORS.maize, marginTop: 20 }}>
            NEW PUZZLE DAILY AT MIDNIGHT ET
          </div>
        </div>
        <div
          style={{
            display: "flex",
            padding: 28,
            background: COLORS.paper,
            border: `6px solid ${COLORS.ink}`,
            boxShadow: `10px 10px 0 ${COLORS.ink}`,
          }}
        >
          <SquareGrid squares={SAMPLE} size={72} gap={12} />
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
