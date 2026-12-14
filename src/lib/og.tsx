/**
 * Shared pieces for the server-drawn images (link preview and story card).
 * Server only: reads the pixel fonts and brand SVGs from disk.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Square } from "./card";
import { DUSK } from "./pixelart";

export const COLORS = {
  ink: "#15152a",
  night: "#15153A",
  paper: "#f1e6c8",
  bone: "#f7f3e8",
  maize: "#ffd23f",
  muted: "#6c6a62",
  green: "#2dd36f",
  yellow: "#ffd23f",
  miss: "#3a3a58",
  royal: "#2F6BFF",
};

const root = process.cwd();

async function svgDataUri(file: string): Promise<string> {
  const svg = await readFile(join(root, "brand", file));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

export async function loadOgAssets() {
  const [pixel, body, logoStacked, logoHorizontal] = await Promise.all([
    readFile(join(root, "src/assets/fonts/PressStart2P-Regular.ttf")),
    readFile(join(root, "src/assets/fonts/VT323-Regular.ttf")),
    svgDataUri("logo-stacked.svg"),
    svgDataUri("logo-horizontal.svg"),
  ]);
  return {
    fonts: [
      { name: "Pixel", data: pixel, weight: 400 as const, style: "normal" as const },
      { name: "Body", data: body, weight: 400 as const, style: "normal" as const },
    ],
    logoStacked,
    logoHorizontal,
  };
}

const SQUARE_COLOR: Record<Square, string> = { g: COLORS.green, y: COLORS.yellow, x: COLORS.miss };

/** The result grid, one row per tier like the text share, as solid tiles (no emoji font). */
export function SquareGrid({ squares, size, gap }: { squares: Square[]; size: number; gap: number }) {
  const rows: Square[][] = [];
  for (let i = 0; i < squares.length; i += 3) rows.push(squares.slice(i, i + 3));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap }}>
      {rows.map((row, r) => (
        <div key={r} style={{ display: "flex", flexDirection: "row", gap }}>
          {row.map((s, i) => (
            <div
              key={i}
              style={{
                width: size,
                height: size,
                background: SQUARE_COLOR[s],
                border: `${Math.max(4, Math.round(size / 12))}px solid ${COLORS.ink}`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * The home screen's golden-hour sky for the server-drawn images: a dark top,
 * hard colour bands down to the horizon, a stepped sun sitting on it and the
 * lot below. Draw it first, absolutely positioned behind the content.
 */
export function DuskSky({
  width,
  height,
  bandsFrom,
  horizon,
  sun,
}: {
  width: number;
  height: number;
  /** y where the coloured bands start; everything above is the night colour. */
  bandsFrom: number;
  /** y of the horizon line. */
  horizon: number;
  sun: { x: number; r: number; step: number };
}) {
  const [night, ...rest] = DUSK.sky;
  const bandH = (horizon - bandsFrom) / rest.length;
  const discRows = (r: number, color: string) => {
    const rows = [];
    for (let y = 0; y < r; y += sun.step) {
      const dy = y + sun.step / 2;
      const hw = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)) / sun.step) * sun.step;
      if (hw <= 0) continue;
      rows.push(
        <div
          key={`${color}-${y}`}
          style={{ position: "absolute", left: sun.x - hw, top: horizon - y - sun.step, width: hw * 2, height: sun.step, background: color }}
        />,
      );
    }
    return rows;
  };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width, height, display: "flex", background: night }}>
      {rest.map((c, i) => (
        <div
          key={c}
          style={{
            position: "absolute",
            left: 0,
            top: Math.round(bandsFrom + i * bandH),
            width,
            height: Math.round(bandsFrom + (i + 1) * bandH) - Math.round(bandsFrom + i * bandH),
            background: c,
          }}
        />
      ))}
      {discRows(sun.r, DUSK.sun)}
      {discRows(Math.round(sun.r * 0.56), DUSK.sunCore)}
      <div style={{ position: "absolute", left: 0, top: horizon, width, height: height - horizon, background: DUSK.ground }} />
    </div>
  );
}
