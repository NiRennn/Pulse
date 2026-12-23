import { brand } from "./brand";
import s from "./style.module.css";
const tracks = [
  "M0 117H73L102 146H147",
  "M16 57H84L131 104H154",
  "M45 181H95L118 158H152",
  "M0 210H68L89 189H121L149 161",
  "M0 88H52L70 106H102L134 138",
  "M98 22L151 75H177L193 91",
  "M90 254L143 201H169L190 180",
  "M29 232H77L114 195",
  "M144 0V28L178 62",
  "M5 146H63L80 163",
  "M155 265V232L180 207",
  "M5 32H68L82 46",
];
const points = [
  [73, 117],
  [16, 57],
  [45, 181],
  [89, 189],
  [52, 88],
  [98, 22],
  [90, 254],
  [114, 195],
  [178, 62],
  [80, 163],
  [180, 207],
  [82, 46],
];
export function Hero() {
  return (
    <div className={s.hero} aria-hidden>
      <svg viewBox="0 0 440 270" fill="none">
        <defs>
          <radialGradient id="halo">
            <stop stopColor="var(--mint)" stopOpacity=".23" />
            <stop offset="1" stopColor="var(--mint)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fade">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".25" stopColor="white" />
            <stop offset=".75" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="mask">
            <rect width="440" height="270" fill="url(#fade)" />
          </mask>
        </defs>
        <g mask="url(#mask)">
          {Array.from({ length: 216 }, (_, i) => (
            <circle
              key={i}
              cx={12 + (i % 18) * 24}
              cy={5 + Math.floor(i / 18) * 24}
              r="1"
              fill="#435361"
              opacity=".42"
            />
          ))}
          {[0, 1].map((side) => (
            <g key={side} transform={side ? "rotate(180 220 135)" : ""}>
              {tracks.map((d, i) => {
                const color =
                  i === 0 || i === 5
                    ? "var(--mint)"
                    : i === 2
                      ? side
                        ? "var(--gold)"
                        : "var(--purple)"
                      : "#26333f";
                return (
                  <g
                    key={i}
                    stroke={color}
                    strokeWidth={i < 3 ? 2 : 1.4}
                    style={{
                      color,
                      filter: color.startsWith("v")
                        ? "drop-shadow(0 0 5px currentColor)"
                        : "",
                    }}
                  >
                    <path d={d} />
                    <circle
                      cx={points[i][0]}
                      cy={points[i][1]}
                      r={i === 2 ? 6 : 3.5}
                      fill={i === 2 ? "currentColor" : "var(--bg)"}
                    />
                  </g>
                );
              })}
            </g>
          ))}
        </g>
        <circle cx="220" cy="135" r="134" fill="url(#halo)" />
        <g transform="translate(220 135)" stroke="var(--mint)">
          <circle r="97" opacity=".13" />
          <circle r="86" strokeDasharray="1 7" opacity=".5" strokeWidth="4" />
          <circle r="74" opacity=".28" />
          <circle
            r="74"
            strokeDasharray="62 170.48"
            strokeWidth="2"
            strokeLinecap="round"
            transform="rotate(-62)"
          />
          <circle r="61" fill="#103332" strokeWidth="2" className={s.glow} />
          <circle r="54" opacity=".19" />
          {[-74, 74].map((x) => (
            <circle
              key={x}
              cx={x}
              r="4"
              fill="var(--mint)"
              className={s.glow}
            />
          ))}
          <brand.Logo
            x="-33"
            y="-33"
            size="66"
            fill="currentColor"
            strokeWidth={1.5}
            className={s.glow}
          />
        </g>
      </svg>
    </div>
  );
}
