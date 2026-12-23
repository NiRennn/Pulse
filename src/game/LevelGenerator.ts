import { seeded } from "./SeededRandom";
import { shape, turn, type Tile } from "./TileRotation";
import { directions, neighbor, opposite } from "./ConnectionValidator";
import { won } from "./WinConditionChecker";
export const campaign = (level: number) =>
  generate("pulse-" + level, [3, 3, 4, 4, 5, 5, 6, 6, 7, 8][level - 1], level);
export function generate(seed: string, n: number, difficulty: number) {
  if (!Number.isInteger(n) || n < 3 || n > 12) throw Error("size");
  const rnd = seeded(seed),
    pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const solution: Tile[] = Array.from({ length: n * n }, () => ({ mask: 0 }));
  const owner = solution.map(() => 0);
  function link(i: number, j: number) {
    const d = directions.find((b) => neighbor(i, b, n) === j)!;
    solution[i].mask |= d;
    solution[j].mask |= opposite(d);
  }
  const mid = Math.floor(n / 2) * (n + 1);
  if (n === 3 && difficulty <= 2) {
    const route = difficulty === 1 ? [3, 4, 5] : [6, 3, 0, 1, 4, 7, 8, 5, 2];
    route.forEach((i, k) => {
      owner[i] = 1;
      if (k) link(route[k - 1], i);
    });
    solution[route[0]].source = 1;
  } else {
    // Grow a spanning forest from disjoint coloured backbones.
    if (difficulty >= 9) {
      solution[mid].bridge = true;
      owner[mid] = -1;
      for (const d of directions) {
        const j = neighbor(mid, d, n);
        link(mid, j);
        owner[j] = d & 5 ? 1 : 2;
      }
      solution[mid - n].source = 1;
      solution[mid - 1].source = 2;
    } else {
      owner[0] = 1;
      solution[0].source = 1;
      if (difficulty >= 8) {
        owner[n * n - 1] = 2;
        solution[n * n - 1].source = 2;
      }
    }
    while (owner.includes(0)) {
      const edges: number[][] = [];
      owner.forEach((c, i) => {
        if (c > 0)
          for (const d of directions) {
            const j = neighbor(i, d, n);
            if (owner[j] === 0) edges.push([i, j]);
          }
      });
      const [i, j] = pick(edges);
      link(i, j);
      owner[j] = owner[i];
    }
  }
  solution.forEach((t, i) => {
    if (!t.source && shape(t.mask) === "end") t.load = owner[i];
  });
  if (difficulty >= 10) {
    const gate = pick(
      solution.filter((t) => !t.source && !t.load && !t.bridge),
    );
    if (gate) gate.gate = true;
  }
  if (difficulty >= 6)
    for (let k = 0; k < Math.floor(n / 2); k++) {
      const t = pick(
        solution.filter(
          (t) =>
            t.mask &&
            !t.locked &&
            !t.bridge &&
            t.gate === undefined &&
            !t.source &&
            !t.load,
        ),
      );
      if (t) t.locked = true;
    }
  if (!won(solution)) throw Error("Invalid graph");
  const initial = solution.map((t, i) => {
    let count = t.gate
      ? 1
      : difficulty === 1
        ? Number(i === 4)
        : rnd() < Math.min(0.9, 0.26 + difficulty * 0.08)
          ? 1 + Math.floor(rnd() * 3)
          : 0;
    while (count-- > 0) t = turn(t);
    return t;
  });
  if (won(initial)) {
    const i = initial.findIndex((t) => t.load);
    initial[i] = turn(initial[i]);
  }
  return { initial, solution, n };
}
