import { describe, expect, it } from "vitest";
import { createGame, reduce } from "@/lib/engine";
import { cardDataFor, cardFileName, cardPath, cardQuery, parseCardQuery, type CardData } from "@/lib/card";
import { gradeForGame } from "@/lib/grading";
import type { Athlete, Puzzle, PuzzleItem, Tier } from "@/lib/types";

function athlete(id: string, tier: Tier): Athlete {
  return { id, name: id, sport: "Football", number: "1", active: true, gender: "m", tier, fame: tier, schools: [`${id}-u`] };
}

function puzzle(kind: "daily" | "practice" = "daily", mode = "football"): Puzzle {
  const items: PuzzleItem[] = [];
  let pos = 0;
  for (const tier of [1, 2, 3, 4, 5] as Tier[]) {
    for (let i = 0; i < 3; i++) items.push({ athlete: athlete(`t${tier}-${i}`, tier), tier, position: pos++ });
  }
  return kind === "daily"
    ? { id: "d", kind, mode, dateET: "2026-12-13", number: 45, items }
    : { id: "p", kind, mode, items };
}

/** Plays a game: correct on even items, gives up on odd ones (skip twice). */
function playedGame(kind: "daily" | "practice" = "daily") {
  let s = createGame(puzzle(kind), 0);
  let now = 0;
  while (s.phase === "playing") {
    const entry = s.queue[0];
    const item = s.puzzle.items[entry.index];
    now += 1000;
    s = entry.index % 2 === 0 ? reduce(s, { type: "guess", schoolId: item.athlete.schools[0], now }) : reduce(s, { type: "skip", now });
  }
  return s;
}

const SAMPLE: CardData = {
  mode: "football",
  number: 45,
  stage: 7,
  grade: "A-",
  points: 3480,
  correct: 14,
  squares: "ggggggggyggxggg".split("") as CardData["squares"],
  streak: 3,
};

describe("story card params", () => {
  it("round-trips a daily card", () => {
    const back = parseCardQuery(new URLSearchParams(cardQuery(SAMPLE)));
    expect(back).toEqual(SAMPLE);
    expect(cardPath(SAMPLE)).toMatch(/^\/card\?m=football&n=45&/);
  });

  it("round-trips practice with no number or streak", () => {
    const practice: CardData = { ...SAMPLE, number: null, streak: null };
    const q = cardQuery(practice);
    expect(q).not.toContain("n=");
    expect(q).not.toContain("k=");
    expect(parseCardQuery(new URLSearchParams(q))).toEqual(practice);
  });

  it("builds the card from a finished game", () => {
    const game = playedGame();
    const data = cardDataFor(game, gradeForGame(game).letter, 2);
    expect(data.number).toBe(45);
    expect(data.squares.filter((s) => s !== "x").length).toBe(game.correct);
    expect(data.streak).toBe(2);
    expect(parseCardQuery(new URLSearchParams(cardQuery(data)))).toEqual(data);
  });

  it("drops the number and streak for practice games", () => {
    const game = playedGame("practice");
    const data = cardDataFor(game, gradeForGame(game).letter, 5);
    expect(data.number).toBeNull();
    expect(data.streak).toBeNull();
  });

  it.each([
    ["unknown mode", { m: "lacrosse-pro" }],
    ["text in the grade", { g: "hello" }],
    ["stage out of range", { s: "99" }],
    ["points above the max", { p: "999999" }],
    ["negative points", { p: "-5" }],
    ["short grid", { r: "ggg" }],
    ["grid that disagrees with correct", { c: "15" }],
    ["non-numeric streak", { k: "lots" }],
  ])("rejects %s", (_, patch) => {
    const params = new URLSearchParams(cardQuery(SAMPLE));
    for (const [k, v] of Object.entries(patch)) params.set(k, v);
    expect(parseCardQuery(params)).toBeNull();
  });

  it("names saved files by puzzle and mode", () => {
    expect(cardFileName(SAMPLE)).toBe("collegian-45-football.png");
    expect(cardFileName({ ...SAMPLE, mode: "classic", number: null })).toBe("collegian-practice.png");
  });
});
