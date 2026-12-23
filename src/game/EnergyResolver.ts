import type { Tile } from "./TileRotation";
import { directions, neighbor, matches } from "./ConnectionValidator";
export function resolve(tiles: Tile[]) {
  const n = Math.sqrt(tiles.length),
    power = tiles.map(() => [0, 0]),
    depth = tiles.map(() => -1);
  const queue: number[][] = [];
  let open = 0;
  tiles.forEach((t, i) => {
    if (t.source) queue.push([i, 0, t.source, 0]);
    for (const d of directions)
      if (
        t.mask & d &&
        !matches(t.mask, tiles[neighbor(i, d, n)]?.mask ?? 0, d)
      )
        open++;
  });
  // Track each colour and bridge axis separately, even in cycles.
  for (let k = 0; k < queue.length; k++) {
    const [i, axis, c, r] = queue[k],
      t = tiles[i];
    if (t.gate === false || power[i][axis] & c) continue;
    power[i][axis] |= c;
    if (depth[i] < 0) depth[i] = r;
    for (const d of directions) {
      if (t.bridge && axis !== Number(!!(d & 10))) continue;
      const j = neighbor(i, d, n),
        b = tiles[j];
      if (b && matches(t.mask, b.mask, d))
        queue.push([j, b.bridge ? Number(!!(d & 10)) : 0, c, r + 1]);
    }
  }
  const total = tiles.filter((t) => t.load).length,
    connected = tiles.filter((t, i) => t.load === power[i][0]).length;
  return { power, depth, open, total, connected };
}
