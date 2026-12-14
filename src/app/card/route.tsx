import { ImageResponse } from "next/og";
import { CARD_HEIGHT, CARD_WIDTH, parseCardQuery, type CardData } from "@/lib/card";
import { COLORS, DuskSky, SquareGrid, loadOgAssets } from "@/lib/og";
import { STAGES } from "@/lib/stages";
import { MODE_BY_ID, isClassic } from "@/lib/modes";

export const runtime = "nodejs";

/**
 * GET /card?m=classic&n=45&s=7&g=A-&p=3480&c=14&r=ggg...&k=3
 * Draws a 1080x1920 results card sized for Instagram and Snapchat stories.
 * Every field is validated in parseCardQuery, so only real game results render.
 */
export async function GET(request: Request) {
  const data = parseCardQuery(new URL(request.url).searchParams);
  if (!data) return new Response("Bad card", { status: 400 });
  const { fonts, logoHorizontal } = await loadOgAssets();
  return new ImageResponse(<StoryCard data={data} logo={logoHorizontal} />, {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    fonts,
    headers: {
      // The image depends only on the query string, so it can be cached forever.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

function StoryCard({ data, logo }: { data: CardData; logo: string }) {
  const mode = MODE_BY_ID.get(data.mode)!;
  const stage = STAGES[data.stage];
  const label = [
    data.number !== null ? `DAILY #${data.number}` : "PRACTICE",
    ...(isClassic(mode) ? [] : [mode.name.toUpperCase()]),
  ].join(" · ");
  const stageSize = stage.name.length > 12 ? 52 : 64;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        // Instagram covers roughly the top and bottom 250px with its own UI.
        padding: "230px 70px 250px",
        fontFamily: "Body",
        color: COLORS.bone,
      }}
    >
      <DuskSky width={CARD_WIDTH} height={CARD_HEIGHT} bandsFrom={900} horizon={1540} sun={{ x: 540, r: 200, step: 12 }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} width={600} height={148} alt="" />

      <div
        style={{
          marginTop: 44,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "36px 40px 40px",
          background: COLORS.paper,
          color: COLORS.ink,
          border: `8px solid ${COLORS.ink}`,
          boxShadow: `14px 14px 0 ${COLORS.ink}`,
        }}
      >
        <div style={{ fontFamily: "Pixel", fontSize: 26, color: COLORS.muted }}>{label}</div>
        <div style={{ fontFamily: "Pixel", fontSize: stageSize, marginTop: 30, textAlign: "center" }}>
          {stage.name.toUpperCase()}
        </div>
        <div style={{ fontSize: 44, marginTop: 14, color: COLORS.muted }}>{stage.caption}</div>

        <div style={{ display: "flex", gap: 20, marginTop: 32, width: "100%" }}>
          <Stat label="GRADE" value={data.grade} accent />
          <Stat label="POINTS" value={data.points.toLocaleString("en-US")} />
          <Stat label="CORRECT" value={`${data.correct}/15`} />
        </div>

        <div style={{ display: "flex", marginTop: 36 }}>
          <SquareGrid squares={data.squares} size={72} gap={12} />
        </div>

        {data.streak !== null && (
          <div style={{ fontFamily: "Pixel", fontSize: 26, marginTop: 28 }}>
            {`STREAK ${data.streak} ${data.streak === 1 ? "DAY" : "DAYS"}`}
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "auto" }}>
        <div style={{ fontFamily: "Pixel", fontSize: 34, color: COLORS.maize }}>CAN YOU BEAT ME?</div>
        <div style={{ fontSize: 54, marginTop: 18 }}>Play free at collegian.io</div>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "18px 8px 20px",
        background: accent ? COLORS.maize : COLORS.bone,
        border: `6px solid ${COLORS.ink}`,
      }}
    >
      <div style={{ fontFamily: "Pixel", fontSize: 20, color: COLORS.muted }}>{label}</div>
      <div style={{ fontFamily: "Pixel", fontSize: accent ? 64 : 40, marginTop: accent ? 14 : 26 }}>{value}</div>
    </div>
  );
}
