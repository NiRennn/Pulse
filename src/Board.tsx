import { motion } from "motion/react";
import { LockKeyhole } from "lucide-react";
import { rotate, type Tile } from "./game/TileRotation";
import { directions } from "./game/ConnectionValidator";
import { resolve } from "./game/EnergyResolver";
import { brand, copy } from "./brand";
import { useGame, move, start, go } from "./store";
import { feedback } from "./feedback";
import s from "./style.module.css";
import { RotateCcw, LogOut } from "lucide-react";
const color = (c: number) =>
  ["var(--wire)", "var(--mint)", "var(--purple)", "var(--gold)"][c];
function Cell({
  tile: t,
  index,
  steps,
  power,
  delay,
  reduced,
  winning,
}: {
  tile: Tile;
  index: number;
  steps: number;
  power: number[];
  delay: number;
  reduced: boolean;
  winning: boolean;
}) {
  let mask = t.mask;
  for (let k = 0; k < steps % 4; k++) mask = rotate(rotate(rotate(mask)));
  const Icon = t.source ? brand.Source : brand.Load;
  const c = color(power[0]);
  return (
    <motion.button
      aria-label={`${t.source ? copy.source : t.load ? copy.load : t.bridge ? copy.bridge : t.gate !== undefined ? copy.switch : copy.wire} ${index + 1}`}
      disabled={!mask || t.locked || t.bridge || winning}
      className={s.cell}
      style={{ color: c, opacity: mask ? 1 : 0.22 }}
      whileTap={reduced ? {} : { scale: 0.92 }}
      onClick={() => {
        move(index);
        const state = useGame.getState();
        feedback(state.p.settings, state.screen === "win");
      }}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        style={{
          filter:
            power[0] || power[1] ? "drop-shadow(0 0 4px currentColor)" : "",
        }}
      >
        {t.bridge ? (
          <>
            <path d="M50 0V100" stroke={c} />
            {["var(--tile)", color(power[1])].map((stroke, k) => (
              <path
                key={k}
                d="M0 50H33C33 26 67 26 67 50H100"
                stroke={stroke}
                strokeWidth={k ? 8 : 19}
              />
            ))}
          </>
        ) : (
          <motion.g
            initial={false}
            animate={{ rotate: t.gate === undefined ? steps * 90 : 0 }}
            style={{ transformBox: "view-box", transformOrigin: "center" }}
            transition={{ duration: reduced ? 0 : 0.19 }}
          >
            <rect width="100" height="100" fill="none" />
            {directions.map((d, k) =>
              mask & d ? (
                <path
                  key={d}
                  d="M50 50V0"
                  transform={`rotate(${90 * k} 50 50)`}
                  stroke="currentColor"
                />
              ) : null,
            )}
          </motion.g>
        )}
        {(t.source || t.load) && (
          <>
            <circle
              cx="50"
              cy="50"
              r="29"
              fill="var(--tile)"
              stroke={color(t.source || t.load!)}
              strokeWidth="4"
            />
            <Icon
              x="30"
              y="30"
              size="40"
              color={color(t.source || t.load!)}
              fill={t.source || power[0] === t.load ? "currentColor" : "none"}
            />
          </>
        )}
        {t.gate !== undefined && (
          <g stroke="var(--gold)" strokeWidth="5">
            <circle cx="50" cy="50" r="26" fill="var(--tile)" />
            <path d={t.gate ? "M34 50H66" : "M34 50L60 35"} />
            <circle cx="66" cy="50" r="3" />
          </g>
        )}
        {t.locked && <LockKeyhole x="6" y="6" size="24" color="var(--gold)" />}
        {power[0] > 0 && !reduced && (
          <motion.circle
            key={String(winning) + power[0]}
            cx="50"
            cy="50"
            fill={c}
            initial={{ r: 4, opacity: 0.85 }}
            animate={{ r: winning ? 66 : 34, opacity: 0 }}
            transition={{ duration: 0.48, delay }}
          />
        )}
      </svg>
    </motion.button>
  );
}
import { duration } from "./DailyChallengeService";
function LevelTime() {
  const seconds = useGame((state) => state.seconds);
  const time = duration(seconds);
  return (
    <span>
      {copy.time} <b>{seconds < 3600 ? time.slice(3) : time}</b>
    </span>
  );
}
export function Board() {
  const tiles = useGame((x) => x.tiles),
    id = useGame((x) => x.id),
    history = useGame((x) => x.history),
    reduced = useGame((x) => x.p.settings.reduced),
    screen = useGame((x) => x.screen),
    e = resolve(tiles),
    n = Math.sqrt(tiles.length),
    isDaily = id.includes("-"),
    winning = screen === "win";
  const counts = tiles.map(() => 0);
  history.forEach((i) => counts[i]++);
  return (
    <section className={s.game} inert={winning}>
      <header>
        <button
          aria-label={copy.exit}
          onClick={() => go(isDaily ? "daily" : "home")}
        >
          <LogOut style={{ transform: "rotate(180deg)" }} />
        </button>
        <h2>{isDaily ? copy.daily : copy.level + " " + id.padStart(2, "0")}</h2>
        <button aria-label={copy.restart} onClick={() => start(id, true)}>
          <RotateCcw />
        </button>
      </header>
      <div className={s.stats}>
        <LevelTime />
        <span>
          {copy.moves} <b>{history.length}</b>
        </span>
      </div>
      <div
        className={s.grid}
        style={{ gridTemplateColumns: `repeat(${n},1fr)` }}
      >
        {tiles.map((tile, i) => (
          <Cell
            key={id + "-" + i}
            tile={tile}
            index={i}
            steps={counts[i]}
            power={e.power[i]}
            winning={winning}
            delay={Math.min(0.7, e.depth[i] * (winning ? 0.044 : 0.018))}
            reduced={reduced}
          />
        ))}
      </div>
    </section>
  );
}
