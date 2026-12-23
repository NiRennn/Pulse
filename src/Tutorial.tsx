import { useEffect, useRef } from "react";
import { LockKeyhole, RotateCw } from "lucide-react";
import { brand, copy } from "./brand";
import { dismissLessons, useGame } from "./store";
import type { Lesson } from "./lessons";
import s from "./style.module.css";

function Diagram({ kind }: { kind: Lesson }) {
  const paths = {
    corner: "M4 32H32V4",
    branch: "M4 32H60 M32 32V60",
    cross: "M4 32H60 M32 4V60",
    lock: "M4 36H60",
    gate: "M4 32H17 M47 32H60",
    bridge: "M32 4V60",
    rotate: "M4 32H60",
    colors: "M4 17H60",
  };
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 64"
      fill="none"
      stroke="var(--mint)"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[kind]} />
      {kind === "rotate" && (
        <>
          <brand.Source
            x="1"
            y="21"
            size="22"
            fill="var(--mint)"
            color="var(--mint)"
          />
          <brand.Load
            x="41"
            y="21"
            size="22"
            color="var(--mint)"
            fill="var(--tile)"
          />
          <RotateCw x="23" y="6" size="18" color="var(--gold)" />
        </>
      )}
      {kind === "lock" && (
        <LockKeyhole x="6" y="6" size="20" color="var(--gold)" />
      )}
      {kind === "bridge" &&
        ["var(--tile)", "var(--purple)"].map((color, i) => (
          <path
            key={i}
            d="M4 32H21C21 14 43 14 43 32H60"
            stroke={color}
            strokeWidth={i ? 5 : 12}
          />
        ))}
      {kind === "colors" && (
        <>
          <path d="M4 47H60" stroke="var(--purple)" />
          {["var(--mint)", "var(--purple)"].map((c, i) => (
            <g key={c}>
              <brand.Source x="3" y={7 + i * 30} size="20" fill={c} color={c} />
              <brand.Load
                x="41"
                y={7 + i * 30}
                size="20"
                fill="var(--tile)"
                color={c}
              />
            </g>
          ))}
        </>
      )}
      {kind === "gate" && (
        <g stroke="var(--gold)" strokeWidth="3">
          <circle cx="32" cy="32" r="18" />
          <path d="M21 32L40 21" />
          <circle cx="43" cy="32" r="2" />
        </g>
      )}
    </svg>
  );
}
export function Tutorial() {
  const lessons = useGame((x) => x.lessons);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    dialog.scrollTop = 0;
    return () => dialog.close();
  }, [lessons]);
  if (!lessons.length) return null;
  const single = lessons.length === 1;
  return (
    <dialog
      ref={ref}
      className={s.lesson}
      aria-labelledby="lesson-title"
      onCancel={dismissLessons}
    >
      {!single && <h2 id="lesson-title">{copy.tutorialTitle}</h2>}
      {lessons.map((key) => (
        <div key={key}>
          <Diagram kind={key} />
          <div>
            <h3 id={single ? "lesson-title" : undefined}>
              {copy.lessons[key][0]}
            </h3>
            <p>{copy.lessons[key][1]}</p>
          </div>
        </div>
      ))}
      <button className={s.primary} onClick={dismissLessons}>
        {copy.understood}
      </button>
    </dialog>
  );
}
