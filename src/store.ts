import { create } from "zustand";
import { campaign } from "./game/LevelGenerator";
import { daily } from "./DailyChallengeService";
import { turn, type Tile } from "./game/TileRotation";
import { won } from "./game/WinConditionChecker";
import { storage, type Progress } from "./ProgressStorage";
import { lessonsFor, type Lesson } from "./lessons";
type Screen =
  "home" | "levels" | "settings" | "daily" | "play" | "pause" | "win";
type State = {
  p: Progress;
  screen: Screen;
  id: string;
  tiles: Tile[];
  history: number[];
  seconds: number;
  error: boolean;
  lessons: Lesson[];
};
export const useGame = create<State>(() => ({
  p: storage.load(),
  screen: "home",
  id: "",
  tiles: [],
  history: [],
  seconds: 0,
  error: false,
  lessons: [],
}));
const { getState: get, setState: set } = useGame;
export const go = (screen: Screen) => set({ screen });
function save(p: Progress) {
  set({ p, error: !storage.save(p) });
}
export function toggle(key: keyof Progress["settings"]) {
  const { p } = get();
  save({ ...p, settings: { ...p.settings, [key]: !p.settings[key] } });
}
const board = (id: string) =>
  id.includes("-") ? daily(id).initial : campaign(+id).initial;
export function start(id: string, reset = false) {
  const { p } = get(),
    run = reset ? undefined : p.runs[id];
  const tiles = board(id);
  for (const i of run?.history ?? []) {
    if (!tiles[i] || turn(tiles[i]) === tiles[i]) return start(id, true);
    tiles[i] = turn(tiles[i]);
  }
  if (won(tiles)) return start(id, true);
  set({
    screen: "play",
    lessons: lessonsFor(tiles, p.learned),
    id,
    tiles,
    history: run?.history ?? [],
    seconds: run?.seconds ?? 0,
  });
  checkpoint();
}
export function dismissLessons() {
  const { p, lessons } = get();
  save({ ...p, learned: [...p.learned, ...lessons] });
  set({ lessons: [] });
}
function checkpoint() {
  const { id, p, history, seconds, tiles } = get();
  const runs = { ...p.runs, [id]: { history, seconds } };
  for (const k in runs)
    if (k.includes("-") && id.includes("-") && k !== id) delete runs[k];
  if (!won(tiles)) {
    save({ ...p, runs, current: id.includes("-") ? p.current : +id });
    return;
  }
  delete runs[id];
  const score = { moves: history.length, seconds },
    old = p.best[id];
  const record =
    !old ||
    old.moves > score.moves ||
    (old.moves === score.moves && old.seconds > seconds);
  save({
    ...p,
    runs,
    current: id.includes("-") ? p.current : undefined,
    best: record ? { ...p.best, [id]: score } : p.best,
    level: id.includes("-")
      ? p.level
      : Math.min(10, Math.max(p.level, +id + 1)),
  });
  go("win");
}
export function tick() {
  if (get().screen === "play" && !get().lessons.length) {
    set({ seconds: get().seconds + 1 });
    checkpoint();
  }
}
export function move(index?: number) {
  const s = get(),
    i = index ?? s.history.at(-1);
  if (i === undefined || s.screen !== "play" || s.lessons.length) return;
  const tiles = s.tiles.slice(),
    t = tiles[i];
  if (!t || turn(t) === t) return;
  tiles[i] = index === undefined ? turn(turn(turn(t))) : turn(t);
  set({
    tiles,
    history: index === undefined ? s.history.slice(0, -1) : [...s.history, i],
  });
  checkpoint();
}
