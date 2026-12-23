import { z } from "zod";
const key = "pulse.progress";
const id = z.string().regex(/^(?:10|[1-9]|\d{4}-\d\d-\d\d)$/);
const score = z.object({
  moves: z.int().positive(),
  seconds: z.int().nonnegative(),
});
const schema = z.object({
  version: z.literal(1),
  learned: z.array(z.string()).default([]),
  current: z.int().min(1).max(10).optional(),
  level: z.int().min(1).max(10),
  best: z.record(id, score),
  runs: z.record(
    id,
    z.object({
      history: z.array(z.int().min(0).max(63)),
      seconds: z.int().nonnegative(),
    }),
  ),
  settings: z.object({
    sound: z.boolean(),
    vibration: z.boolean(),
    reduced: z.boolean(),
  }),
});
export type Progress = z.infer<typeof schema>;
export const storage = {
  load(): Progress {
    try {
      const p = schema.parse(JSON.parse(localStorage.getItem(key) ?? "null"));
      for (let i = 1; i < p.level; i++) if (!p.best[i]) throw Error();
      if (p.current && p.current > p.level) delete p.current;
      return p;
    } catch {
      return {
        version: 1,
        learned: [],
        level: 1,
        best: {},
        runs: {},
        settings: {
          sound: true,
          vibration: true,
          reduced:
            typeof matchMedia !== "undefined" &&
            matchMedia("(prefers-reduced-motion: reduce)").matches,
        },
      };
    }
  },
  save(p: Progress) {
    try {
      localStorage.setItem(key, JSON.stringify(p));
      return true;
    } catch {
      return false;
    }
  },
};
