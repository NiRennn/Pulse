export const directions = [1, 2, 4, 8];
export const opposite = (d: number) =>
  d === 1 ? 4 : d === 2 ? 8 : d === 4 ? 1 : 2;
export function neighbor(i: number, d: number, n: number) {
  if ((d === 2 && i % n === n - 1) || (d === 8 && i % n === 0)) return -1;
  const j = i + (d === 1 ? -n : d === 2 ? 1 : d === 4 ? n : -1);
  return j < 0 || j >= n * n ? -1 : j;
}
export function matches(a: number, b: number, d: number) {
  return !!(a & d) && !!(b & opposite(d));
}
