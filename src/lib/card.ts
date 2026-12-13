/**
 * The story-sized results card (1080x1920) is drawn on the server by
 * /card from a handful of query parameters. This module turns a finished game
 * into those parameters and parses them back, rejecting anything that could
 * not have come from a real game, so the route never renders arbitrary text.
 */
import type { GameState } from "./engine";
import { ITEMS_PER_GAME, maxPointsFor, orderedResults } from "./engine";
import { STAGES } from "./stages";
import { MODE_BY_ID } from "./modes";

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;

/** g = correct first try, y = correct on a second look, x = missed. */
export type Square = "g" | "y" | "x";

export const GRADE_LETTERS = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "F"] as const;

export interface CardData {
  mode: string;
  /** Daily puzzle number; null for practice. */
  number: number | null;
  stage: number;
  grade: string;
  points: number;
  correct: number;
  squares: Square[];
  /** Daily streak; null when not shown. */
  streak: number | null;
}

export function cardSquares(state: GameState): Square[] {
  return orderedResults(state).map(({ result }) => {
    if (result?.status === "correct") return result.deferred ? "y" : "g";
    return "x";
  });
}

export function cardDataFor(state: GameState, grade: string, streak: number | null): CardData {
  const isDaily = state.puzzle.kind === "daily";
  return {
    mode: state.puzzle.mode,
    number: isDaily && state.puzzle.number ? state.puzzle.number : null,
    stage: state.stage,
    grade,
    points: state.points,
    correct: state.correct,
    squares: cardSquares(state),
    streak: isDaily && streak && streak > 0 ? streak : null,
  };
}

export function cardQuery(data: CardData): string {
  const p = new URLSearchParams();
  p.set("m", data.mode);
  if (data.number !== null) p.set("n", String(data.number));
  p.set("s", String(data.stage));
  p.set("g", data.grade);
  p.set("p", String(data.points));
  p.set("c", String(data.correct));
  p.set("r", data.squares.join(""));
  if (data.streak !== null) p.set("k", String(data.streak));
  return p.toString();
}

export function cardPath(data: CardData): string {
  return `/card?${cardQuery(data)}`;
}

function intParam(v: string | null, min: number, max: number): number | null {
  if (v === null || !/^\d{1,6}$/.test(v)) return null;
  const n = Number(v);
  return n >= min && n <= max ? n : null;
}

/** Highest score possible in one game: every athlete right at full speed. */
const MAX_POINTS = [1, 2, 3, 4, 5].reduce((s, t) => s + 3 * maxPointsFor(t as 1 | 2 | 3 | 4 | 5), 0);

export function parseCardQuery(params: URLSearchParams): CardData | null {
  const mode = params.get("m") ?? "";
  if (!MODE_BY_ID.has(mode)) return null;

  const rawNumber = params.get("n");
  const number = rawNumber === null ? null : intParam(rawNumber, 1, 99_999);
  if (rawNumber !== null && number === null) return null;

  const stage = intParam(params.get("s"), 0, STAGES.length - 1);
  const points = intParam(params.get("p"), 0, MAX_POINTS);
  const correct = intParam(params.get("c"), 0, ITEMS_PER_GAME);
  if (stage === null || points === null || correct === null) return null;

  const grade = params.get("g") ?? "";
  if (!(GRADE_LETTERS as readonly string[]).includes(grade)) return null;

  const r = params.get("r") ?? "";
  if (!new RegExp(`^[gyx]{${ITEMS_PER_GAME}}$`).test(r)) return null;
  const squares = r.split("") as Square[];
  if (squares.filter((s) => s !== "x").length !== correct) return null;

  const rawStreak = params.get("k");
  const streak = rawStreak === null ? null : intParam(rawStreak, 1, 99_999);
  if (rawStreak !== null && streak === null) return null;

  return { mode, number, stage, grade, points, correct, squares, streak };
}

/** File name for a saved card, e.g. collegian-45-football.png. */
export function cardFileName(data: CardData): string {
  const parts = ["collegian", data.number !== null ? String(data.number) : "practice"];
  if (data.mode !== "classic") parts.push(data.mode);
  return `${parts.join("-")}.png`;
}
