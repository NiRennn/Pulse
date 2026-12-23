import { it, expect, vi } from "vitest";
import { rotate, turn } from "./TileRotation";
import { matches, neighbor } from "./ConnectionValidator";
import { campaign, generate } from "./LevelGenerator";
import { won } from "./WinConditionChecker";
import { resolve } from "./EnergyResolver";
import { daily, day, countdown } from "../DailyChallengeService";
import { move, useGame, start, dismissLessons, tick } from "../store";
import { storage } from "../ProgressStorage";
it("rotates clockwise and respects locks", () => {
  expect(rotate(9)).toBe(3);
  for (let m = 0; m < 16; m++)
    expect(rotate(rotate(rotate(rotate(m))))).toBe(m);
  expect(turn({ mask: 2, locked: true }).mask).toBe(2);
});
it("matches reciprocal ports without wrapping", () => {
  expect(matches(2, 8, 2)).toBe(true);
  expect(matches(2, 2, 2)).toBe(false);
  expect(neighbor(2, 2, 3)).toBe(-1);
});
it("requires power and closed ports", () => {
  const t = campaign(1).solution;
  expect(won(t)).toBe(true);
  expect(resolve(t).depth[5]).toBe(2);
  t[4] = { mask: 10, gate: false };
  expect(resolve(t).connected).toBe(0);
  t[4] = { mask: 11 };
  expect(resolve(t).connected).toBe(1);
  expect(won(t)).toBe(false);
  t[4] = { mask: 10 };
  t[0] = { mask: 2 };
  t[1] = { mask: 8 };
  expect(won(t)).toBe(false);
});
it("isolates bridge channels and rejects wrong colours", () => {
  const t = campaign(9).solution;
  expect(resolve(t).power[t.findIndex((x) => x.bridge)]).toEqual([1, 2]);
  const load = t.find((x) => x.load)!;
  load.load = load.load === 1 ? 2 : 1;
  expect(won(t)).toBe(false);
});
it("is deterministic", () =>
  expect(generate("abc", 5, 4)).toEqual(generate("abc", 5, 4)));
it("changes at UTC midnight", () => {
  const now = Date.parse("2026-03-01T00:59:59+01:00");
  expect(day(now)).toBe("2026-02-28");
  expect(countdown(now)).toBe("00:00:01");
  expect(daily(day(now))).not.toEqual(daily(day(now + 1000)));
  expect(daily(day(now))).toEqual(daily("2026-02-28"));
});
it("verifies 365 daily puzzles", () => {
  const seen = new Set();
  for (let i = 0; i < 365; i++) {
    const { initial, solution } = daily(day(Date.UTC(2026, 0, i + 1)));
    expect(won(initial)).toBe(false);
    expect(won(solution)).toBe(true);
    seen.add(JSON.stringify(initial));
  }
  expect(seen.size).toBe(365);
});
it("undoes and resumes a run", () => {
  start("2");
  dismissLessons();
  const original = useGame.getState().tiles;
  move(0);
  move(0);
  start("2");
  dismissLessons();
  move();
  move();
  expect(useGame.getState().tiles).toEqual(original);
});
it("solves all campaign boards and two days through gameplay", () => {
  for (const id of [
    ...Array.from({ length: 10 }, (_, i) => String(i + 1)),
    "2026-03-01",
    "2026-03-02",
  ]) {
    const { solution, initial, n } = +id ? campaign(+id) : daily(id);
    if (+id) expect(n).toBe([3, 3, 4, 4, 5, 5, 6, 6, 7, 8][+id - 1]);
    expect(won(initial)).toBe(false);
    start(id, true);
    dismissLessons();
    solution.forEach((target, i) => {
      for (let k = 0; k < 3; k++) {
        const t = useGame.getState().tiles[i];
        if (t.mask === target.mask && t.gate === target.gate) break;
        move(i);
      }
    });
    expect(useGame.getState().screen).toBe("win");
  }
  expect(Object.keys(useGame.getState().p.best)).toHaveLength(12);
});
it("falls back on corrupt or obsolete storage", () => {
  for (const raw of ["{", '{"version":0}']) {
    vi.stubGlobal("localStorage", { getItem: () => raw });
    expect(storage.load().level).toBe(1);
  }
  vi.unstubAllGlobals();
});

it("pauses gameplay until the new lesson is acknowledged", () => {
  const original = useGame.getState();
  useGame.setState({ p: { ...original.p, learned: [] } });
  start("1", true);
  expect(useGame.getState().lessons).toEqual(["rotate"]);
  tick();
  move(4);
  expect(useGame.getState().seconds).toBe(0);
  expect(useGame.getState().history).toHaveLength(0);
  dismissLessons();
  start("1", true);
  expect(useGame.getState().lessons).toEqual([]);
  start("2", true);
  expect(useGame.getState().lessons).toEqual(["corner"]);
  useGame.setState(original);
});
