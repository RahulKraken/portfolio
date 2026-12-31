"use client";

import { between, curve, n, near, TAU, WIDTH, type Caption } from "./draw";
import { Moving } from "./Moving";

const OVERTONES = 6;
const BASE = 220;

/** Roughness of two plain tones: nothing when equal, most when close, little when far apart. */
function rough(a: number, b: number, loudness: number) {
  const low = Math.min(a, b);
  const apart = (0.24 / (0.021 * low + 19)) * Math.abs(a - b);
  return loudness * (Math.exp(-3.5 * apart) - Math.exp(-5.75 * apart));
}

/** The same for two notes, each with its overtones, every pair added up. */
function roughness(ratio: number) {
  const tones = [1, ratio].flatMap((r) =>
    Array.from({ length: OVERTONES }, (_, k) => ({ hertz: BASE * r * (k + 1), loud: 0.88 ** k })),
  );
  let sum = 0;
  for (let i = 0; i < tones.length; i++)
    for (let j = i + 1; j < tones.length; j++)
      sum += rough(tones[i].hertz, tones[j].hertz, Math.min(tones[i].loud, tones[j].loud));
  return sum;
}

const LEFT = 24;
const SPAN = 592;
const FLOOR = roughness(1);
const samples = Array.from(
  { length: SPAN / 2 + 1 },
  (_, i) => roughness(2 ** ((i * 2) / SPAN)) - FLOOR,
);
const TOP = Math.max(...samples);
const height = (x: number) => 150 - 126 * (samples[Math.round((x - LEFT) / 2)] / TOP);
const roughCurve = curve(height, LEFT, LEFT + SPAN);
const dips: [string, number][] = [
  ["6:5", 6 / 5],
  ["5:4", 5 / 4],
  ["4:3", 4 / 3],
  ["3:2", 3 / 2],
  ["5:3", 5 / 3],
  ["2:1", 2],
];

/** One note slides up an octave against another, and the roughness between them rises and dips. */
export function RoughnessFigure({ children }: Caption) {
  return (
    <Moving
      label="A dot slides along a curve that rises and falls, with dips at 6 to 5, 5 to 4, 4 to 3, 3 to 2, 5 to 3 and 2 to 1"
      size={[WIDTH, 196]}
      from={9.6}
      draw={(t) => {
        const x = LEFT + SPAN * (0.5 - 0.5 * Math.cos((TAU * t) / 26));
        const place = LEFT + 2 * Math.round((x - LEFT) / 2);
        return (
          <>
            <path className="line" d={roughCurve} />
            <g id="part-dips">
              {dips.map(([name, ratio]) => {
                const at = LEFT + SPAN * Math.log2(ratio);
                const close = near(at - x, 26);
                return (
                  <g key={name}>
                    <path
                      className="dotted"
                      d={`M${n(at)} ${n(height(LEFT + 2 * Math.round((at - LEFT) / 2)) + 6)}V166`}
                    />
                    <text
                      x={n(at)}
                      y={188}
                      className={name === "6:5" ? "small" : undefined}
                      textAnchor="middle"
                      style={{ fillOpacity: n(0.55 + 0.45 * close) }}
                    >
                      {name}
                    </text>
                  </g>
                );
              })}
            </g>
            <circle className="second" cx={n(place)} cy={n(height(place))} r={6} />
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** Where along the strip in the ear a pitch is felt most (Greenwood's map for people). */
const spot = (hertz: number) => 1 - Math.log10(hertz / 165.4 + 0.88) / 2.1;

export function EarFigure({ children }: Caption) {
  const left = 40;
  const length = 560;
  const y = 88;
  return (
    <Moving
      label="A long strip. As the pitch goes up, the place where the strip shakes moves from the far end to the near end"
      size={[WIDTH, 176]}
      from={3.2}
      draw={(t) => {
        const hertz = 110 * 2 ** (6 * (0.5 - 0.5 * Math.cos((TAU * t) / 18)));
        const peak = left + length * spot(hertz);
        const bump = (x: number) => {
          const away = (x - peak) / (x < peak ? 95 : 26);
          return Math.exp(-away * away);
        };
        const wave = curve(
          (x) => y - 40 * bump(x) * Math.cos((x - peak) / (7 + Math.max(0, peak - x) / 14) - t * 9),
          left,
          left + length,
        );
        return (
          <>
            <path className="faint" d={`M${left} ${y}H${left + length}`} />
            <path id="part-strip" className="line second" d={wave} />
            <g id="part-near">
              <circle cx={left} cy={y} r={3} />
              <text x={left - 14} y={160}>
                high notes
              </text>
            </g>
            <g id="part-far">
              <circle cx={left + length} cy={y} r={3} />
              <text x={left + length + 14} y={160} textAnchor="end">
                low notes
              </text>
            </g>
            <text
              className="second"
              x={n(Math.min(WIDTH - 60, Math.max(60, peak)))}
              y={26}
              textAnchor="middle"
            >
              {Math.round(hertz)} Hz
            </text>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** Two parts of the reward system, one busy before the chill and one at it. */
export function ChillFigure({ children }: Caption) {
  const peak = 470;
  const base = 146;
  const before = (x: number) => base - 78 * between(x, 130, 390) * (1 - between(x, 400, 500));
  const during = (x: number) =>
    base - 108 * between(x, 390, peak) * (1 - between(x, peak + 10, 600));
  return (
    <Moving
      label="Two curves over time. One rises slowly before the chill and falls, the other rises sharply at the chill"
      size={[WIDTH, 190]}
      from={7.2}
      draw={(t) => {
        const x = Math.min(WIDTH, (t % 9) * 82);
        const part = (id: string, line: (x: number) => number, className?: string) => (
          <g id={id} className={className}>
            <path className="faint" d={curve(line, 0, WIDTH, 5)} />
            <path className="line" d={curve(line, 0, Math.max(5, x), 5)} />
            <circle cx={n(x)} cy={n(line(x))} r={5} />
          </g>
        );
        return (
          <>
            <path className="dotted" d={`M${peak} 18V${base}`} />
            <text x={peak} y={178} textAnchor="middle">
              the chill
            </text>
            <text x={130} y={178} textAnchor="middle">
              waiting for it
            </text>
            {part("part-before", before)}
            {part("part-peak", during, "second")}
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}
