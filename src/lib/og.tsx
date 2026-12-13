/**
 * Shared pieces for the server-drawn images (link preview and story card).
 * Server only: reads the pixel fonts and brand SVGs from disk.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Square } from "./card";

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
