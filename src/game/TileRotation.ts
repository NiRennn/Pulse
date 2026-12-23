export type Tile = {
  mask: number;
  source?: number;
  load?: number;
  locked?: boolean;
  bridge?: boolean;
  gate?: boolean;
};
export function rotate(mask: number) {
  return ((mask << 1) & 15) | (mask >> 3);
}
export function turn(t: Tile): Tile {
  if (!t.mask || t.locked || t.bridge) return t;
  return t.gate !== undefined
    ? { ...t, gate: !t.gate }
    : { ...t, mask: rotate(t.mask) };
}
export function shape(m: number) {
  return !m
    ? "empty"
    : m === 15
      ? "cross"
      : [1, 2, 4, 8].includes(m)
        ? "end"
        : [5, 10].includes(m)
          ? "line"
          : [3, 6, 9, 12].includes(m)
            ? "corner"
            : "tee";
}
