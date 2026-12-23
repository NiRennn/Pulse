import { shape, type Tile } from "./game/TileRotation";

export function lessonsFor(tiles: Tile[], learned: string[]) {
  const present = {
    rotate: true,
    corner: tiles.some((t) => shape(t.mask) === "corner"),
    branch: tiles.some((t) => shape(t.mask) === "tee"),
    cross: tiles.some((t) => !t.bridge && t.mask === 15),
    lock: tiles.some((t) => t.locked),
    colors: tiles.some((t) => t.source === 2),
    bridge: tiles.some((t) => t.bridge),
    gate: tiles.some((t) => t.gate !== undefined),
  };
  return (Object.keys(present) as (keyof typeof present)[]).filter(
    (key) => present[key] && !learned.includes(key),
  );
}
export type Lesson = ReturnType<typeof lessonsFor>[number];
