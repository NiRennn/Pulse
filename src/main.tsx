import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import { motion, MotionConfig } from "motion/react";
import {
  Settings2,
  ChevronRight,
  ChevronLeft,
  LayoutGrid,
  CalendarDays,
  Play,
  Check,
  LockKeyhole,
  Volume2,
  Vibrate,
  Sparkles,
  Trophy,
  RotateCcw,
  LogOut,
} from "lucide-react";
import "@fontsource-variable/manrope";
import { brand, copy as t } from "./brand";
import { useGame, start, go, toggle, tick } from "./store";
import { day, countdown, clock, duration } from "./DailyChallengeService";
import { Hero } from "./Hero";
import { Board } from "./Board";
import s from "./style.module.css";
const pad = (n: number) => String(n).padStart(2, "0");
function Timer() {
  const [now, set] = useState(clock.now);
  useEffect(() => {
    const timer = setInterval(() => set(clock.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <time>{countdown(now)}</time>;
}
function Home() {
  const { level: unlocked, current, best, runs } = useGame((x) => x.p),
    level = current ?? unlocked;
  const completed = Object.keys(best).filter((k) => !k.includes("-")).length;
  return (
    <section className={s.home}>
      <header>
        <strong>
          <brand.Logo fill="currentColor" />
          {brand.name}
        </strong>
        <button aria-label={t.settings} onClick={() => go("settings")}>
          <Settings2 />
        </button>
      </header>
      <Hero />
      <h1>
        {t.level} <em>{pad(level)}</em>
      </h1>
      <div className={s.progress}>
        <div>
          {t.progress}
          <b>{completed} / 10</b>
        </div>
        <div>
          {Array.from({ length: 10 }, (_, i) => (
            <i
              key={i}
              className={
                best[i + 1] ? s.filled : i + 1 === level ? s.current : undefined
              }
            />
          ))}
        </div>
      </div>
      <button className={s.primary} onClick={() => start(String(level))}>
        <Play fill="currentColor" size={20} />
        {runs[level] ? t.play : best[level] ? t.again : t.newGame}
      </button>
      <button className={s.row} onClick={() => go("levels")}>
        <LayoutGrid color="var(--purple)" />
        {t.levels}
        <ChevronRight />
      </button>
      <button className={s.row} onClick={() => go("daily")}>
        <CalendarDays color="var(--gold)" />
        {t.daily}
        <Timer />
        <ChevronRight />
      </button>
    </section>
  );
}
function SettingsControls() {
  const settings = useGame((x) => x.p.settings);
  return (Object.keys(settings) as (keyof typeof settings)[]).map((key, i) => {
    const Icon = [Volume2, Vibrate, Sparkles][i];
    return (
      <button
        key={key}
        className={s.row}
        role="switch"
        aria-checked={settings[key]}
        onClick={() => toggle(key)}
      >
        <Icon />
        {t.options[key]}
        <i />
      </button>
    );
  });
}
function PauseMenu() {
  const id = useGame((state) => state.id);
  const [options, setOptions] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const back = () => (options ? setOptions(false) : go("play"));
  return (
    <dialog
      ref={ref}
      className={s.pause}
      aria-labelledby="pause-title"
      onCancel={(event) => {
        event.preventDefault();
        back();
      }}
    >
      <h2 id="pause-title">{options ? t.settings : t.pause}</h2>
      {options ? (
        <>
          <SettingsControls />
          <button className={s.primary} onClick={back}>
            <ChevronLeft />
            {t.back}
          </button>
        </>
      ) : (
        <>
          <button className={s.primary} onClick={back}>
            <Play fill="currentColor" size={19} />
            {t.play}
          </button>
          <button className={s.row} onClick={() => start(id, true)}>
            <RotateCcw />
            {t.restart}
          </button>
          <button className={s.row} onClick={() => setOptions(true)}>
            <Settings2 />
            {t.settings}
            <ChevronRight />
          </button>
          <button className={s.row} onClick={() => go("home")}>
            <LogOut />
            {t.exit}
          </button>
        </>
      )}
    </dialog>
  );
}
function Menu({ date }: { date: string }) {
  const {
    screen,
    p: { best, level, runs },
  } = useGame();
  if (
    screen === "home" ||
    screen === "play" ||
    screen === "pause" ||
    screen === "win"
  )
    return null;
  const dates = Object.keys(best)
    .filter((k) => k.includes("-"))
    .sort()
    .reverse();
  return (
    <section className={s.menu}>
      <header>
        <button aria-label={t.back} onClick={() => go("home")}>
          <ChevronLeft />
        </button>
        <h2>{t[screen]}</h2>
        <span />
      </header>
      {screen === "levels" ? (
        <div className={s.levels}>
          {Array.from({ length: 10 }, (_, i) => {
            const k = i + 1,
              record = best[k];
            return (
              <button
                key={k}
                disabled={k > level}
                onClick={() => start(String(k))}
              >
                <b>{pad(k)}</b>
                {record ? (
                  <Check color="var(--mint)" />
                ) : k > level ? (
                  <LockKeyhole />
                ) : (
                  <Play color="var(--mint)" />
                )}
                <small>
                  {record
                    ? t.moves +
                      " · " +
                      record.moves +
                      " / " +
                      duration(record.seconds)
                    : k > level
                      ? t.locked
                      : runs[k]
                        ? t.play
                        : t.begin}
                </small>
              </button>
            );
          })}
        </div>
      ) : screen === "settings" ? (
        <SettingsControls />
      ) : (
        <>
          <CalendarDays size={48} color="var(--gold)" />
          <h2>{date}</h2>
          <p>
            {t.until} · <Timer />
          </p>
          <button className={s.primary} onClick={() => start(date)}>
            {runs[date] ? t.play : best[date] ? t.again : t.begin}
          </button>
          <p>
            {t.done} · {dates.length}
          </p>
          <h3>{t.history}</h3>
          {dates.length ? (
            dates.map((d) => (
              <div key={d} className={s.stats}>
                {d}
                <span>
                  {t.moves} · {best[d].moves} / {duration(best[d].seconds)}
                </span>
              </div>
            ))
          ) : (
            <p>{t.empty}</p>
          )}
        </>
      )}
    </section>
  );
}
function Win() {
  const { p, id, seconds, history } = useGame(),
    b = p.best[id],
    next = +id < 10;
  return (
    <motion.section
      className={s.win}
      initial={{ opacity: 0, visibility: "hidden" }}
      animate={{ opacity: 1, visibility: "visible" }}
      transition={{
        delay: p.settings.reduced ? 0 : 1.15,
        duration: p.settings.reduced ? 0 : 0.3,
      }}
    >
      <Trophy size={54} color="var(--gold)" />
      <h1>{t.win}</h1>
      <div className={s.stats}>
        {t.moves}
        <b>{history.length}</b>
      </div>
      <div className={s.stats}>
        {t.time}
        <b>{duration(seconds)}</b>
      </div>
      <div className={s.stats}>
        {t.best}
        <b>
          {b.moves} / {duration(b.seconds)}
        </b>
      </div>
      <button
        className={s.primary}
        onClick={() => (next ? start(String(+id + 1)) : go("home"))}
      >
        {next ? t.next : t.home}
      </button>
      <button
        className={s.row}
        onClick={() => (next ? go("home") : start(id, true))}
      >
        {next ? t.home : t.again}
      </button>
    </motion.section>
  );
}
import { Tutorial } from "./Tutorial";
function App() {
  const screen = useGame((x) => x.screen),
    reduced = useGame((x) => x.p.settings.reduced),
    error = useGame((x) => x.error);
  const [date, setDate] = useState(day());
  useEffect(() => {
    const timer = setInterval(() => {
      const today = day(),
        state = useGame.getState();
      setDate(today);
      if (
        state.id.includes("-") &&
        state.id !== today &&
        ["play", "pause", "win"].includes(state.screen)
      )
        go("daily");
      else if (!document.hidden) tick();
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  const playing = screen === "play" || screen === "pause" || screen === "win";
  return (
    <MotionConfig reducedMotion={reduced ? "always" : "never"}>
      <main
        style={brand.theme as CSSProperties}
        className={reduced ? s.reduced : ""}
      >
        <motion.div
          key={playing ? "game" : screen}
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {screen === "home" ? (
            <Home />
          ) : playing ? (
            <Board />
          ) : (
            <Menu date={date} />
          )}
          {screen === "pause" && <PauseMenu />}
          {screen === "win" && <Win />}
          {screen === "play" && <Tutorial />}
        </motion.div>
        {error && <aside>{t.error}</aside>}
      </main>
    </MotionConfig>
  );
}
document.title = brand.name;
function initTelegram() {
  window.Telegram?.WebApp?.ready?.();
  window.Telegram?.WebApp?.expand?.();
}
if (!window.Telegram && location.hash.includes("tgWebAppVersion=")) {
  const sdk = document.createElement("script");
  sdk.src = "https://telegram.org/js/telegram-web-app.js";
  sdk.onload = initTelegram;
  document.head.append(sdk);
} else initTelegram();
createRoot(document.getElementById("root")!).render(<App />);
