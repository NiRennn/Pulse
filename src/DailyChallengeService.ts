import { generate } from "./game/LevelGenerator";
export const clock = { now: () => Date.now() };
export const day = (now = clock.now()) =>
  new Date(now).toISOString().slice(0, 10);
export const daily = (date: string) => generate(date, 6, 10);
export function duration(seconds: number) {
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
}
export const countdown = (now: number) =>
  duration(86400 - (Math.floor(now / 1000) % 86400));
