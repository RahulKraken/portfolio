"use client";

import { Moving } from "./Moving";

type Caption = { children: React.ReactNode };

const TAU = Math.PI * 2;
const WIDTH = 640;

/** Fixed decimals, so the server and the browser write the same path. */
const n = (value: number) => value.toFixed(2);

function curve(y: (x: number) => number, from = 0, to = WIDTH, step = 2) {
  let d = "";
  for (let x = from; x <= to; x += step) d += `${d ? "L" : "M"}${n(x)} ${n(y(x))}`;
  return d;
}

/** Slow at both ends, for x from 0 to 1. */
const ease = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

/** 1 at zero distance, fading out over `reach`. */
const near = (distance: number, reach: number) => Math.max(0, 1 - Math.abs(distance) / reach);

/** A string swings, and its middle draws a wave. */
export function StringFigure({ children }: Caption) {
  const middle = 110;
  const start = 250;
  const wave = 130;
  const swing = 46;
  const y = 82;
  return (
    <Moving
      label="A string moves up and down while its middle point draws a wave"
      size={[WIDTH, 190]}
      from={0.12}
      draw={(t) => {
        const at = (delay: number) => y - swing * Math.cos(TAU * (0.55 * t - delay));
        const string = (size: number) =>
          `M10 ${y}Q${middle} ${n(y + size * 2)} ${middle * 2 - 10} ${y}`;
        const now = at(0);
        return (
          <>
            <path className="faint" d={`${string(swing)}${string(-swing)}`} />
            <path className="dotted" d={`M${middle} ${n(now)}H${start}`} />
            <g id="part-string">
              <path className="line" d={string(now - y)} />
              <circle cx={10} cy={y} r={3} />
              <circle cx={middle * 2 - 10} cy={y} r={3} />
              <circle className="second" cx={middle} cy={n(now)} r={6} />
            </g>
            <path
              id="part-trace"
              className="line second"
              d={curve((x) => at((x - start) / wave), start)}
            />
            <g id="part-one-swing">
              <path className="line" d={`M${start + wave} 152v8h${wave}v-8`} />
              <text x={start + wave * 1.5} y={182} textAnchor="middle">
                one swing
              </text>
            </g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

const names = ["A", "A♯", "B", "C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A"];

/** One dot slides over every frequency between two As, and the marks it passes swell. */
export function SpectrumFigure({ children }: Caption) {
  const left = 26;
  const octave = WIDTH - left * 2;
  const y = 128;
  return (
    <Moving
      label="A dot slides along a line of frequencies from 110 to 220 hertz, past twelve evenly spaced marks"
      size={[WIDTH, 190]}
      from={5.1}
      draw={(t) => {
        const place = 0.5 - 0.5 * Math.cos((TAU * t) / 22);
        const x = left + place * octave;
        const hertz = 110 * 2 ** place;
        return (
          <>
            <path
              id="part-this-wave"
              className="line second"
              d={curve(
                (at) => 34 - 20 * Math.sin((TAU * (at - WIDTH / 2) * hertz) / 11000 - t * 4),
              )}
            />
            <path id="part-any" className="line" d={`M${left} ${y}H${WIDTH - left}`} />
            <g id="part-marks">
              {names.map((name, i) => {
                const mark = left + (i / 12) * octave;
                const lift = ease(near(mark - x, 46));
                return (
                  <g key={i}>
                    <path className="line" d={`M${n(mark)} ${n(y - 7 - lift * 9)}V${y + 7}`} />
                    <text
                      x={n(mark)}
                      y={168}
                      textAnchor="middle"
                      className={name.length > 1 ? "small" : undefined}
                      style={{ fillOpacity: n(0.55 + 0.45 * lift) }}
                    >
                      {name}
                    </text>
                  </g>
                );
              })}
            </g>
            <g className="second">
              <circle cx={n(x)} cy={y} r={6} />
              <text x={n(Math.min(WIDTH - 50, Math.max(50, x)))} y={94} textAnchor="middle">
                {Math.round(hertz)} Hz
              </text>
            </g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/**
 * Waves in whole-number ratios, one above the other. A line sweeps across them, and the places
 * where all of them start again together flash as it passes.
 */
function Ratio({
  label,
  parts,
  repeats,
  children,
}: Caption & {
  label: string;
  parts: { ratio: number; name: string; id: string }[];
  repeats: number;
}) {
  const left = 90;
  const right = WIDTH - 12;
  const row = 66;
  const height = parts.length * row + 20;
  const gap = (right - left) / repeats;
  return (
    <Moving
      label={label}
      size={[WIDTH, height]}
      from={1.6}
      draw={(t) => {
        const sweep = left + ((t * 95) % (right - left + 60));
        const row0 = 10 + row / 2;
        const y = (i: number, x: number) =>
          row0 + i * row - 22 * Math.cos((TAU * parts[i].ratio * (x - left)) / gap);
        return (
          <>
            <g id="part-meet">
              {Array.from({ length: repeats + 1 }, (_, k) => {
                const x = left + k * gap;
                const glow = sweep < x ? 0 : near(sweep - x, 70);
                return (
                  <g key={k}>
                    <path className="faint" d={`M${n(x)} 6V${height - 6}`} />
                    <path
                      className="line"
                      d={`M${n(x)} 6V${height - 6}`}
                      style={{ strokeOpacity: n(glow) }}
                    />
                    {parts.map((part, i) => (
                      <circle
                        key={part.id}
                        cx={n(x)}
                        cy={row0 + i * row - 22}
                        r={n(3 + 4 * glow)}
                      />
                    ))}
                  </g>
                );
              })}
            </g>
            {parts.map((part, i) => (
              <g key={part.id} id={part.id} className={i ? "second" : undefined}>
                <text x={0} y={row0 + i * row + 5}>
                  {part.name}
                </text>
                <path className="line" d={curve((x) => y(i, x), left, right)} />
                {sweep <= right && <circle cx={n(sweep)} cy={n(y(i, sweep))} r={4} />}
              </g>
            ))}
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

export function OctaveFigure({ children }: Caption) {
  return (
    <Ratio
      label="Two waves, the second swinging twice for every swing of the first"
      parts={[
        { ratio: 1, name: "110 Hz", id: "part-low" },
        { ratio: 2, name: "220 Hz", id: "part-high" },
      ]}
      repeats={5}
    >
      {children}
    </Ratio>
  );
}

export function ChordFigure({ children }: Caption) {
  return (
    <Ratio
      label="Three waves swinging four, five and six times between the points where they meet"
      parts={[
        { ratio: 4, name: "A", id: "part-a" },
        { ratio: 5, name: "C♯", id: "part-c-sharp" },
        { ratio: 6, name: "E", id: "part-e" },
      ]}
      repeats={3}
    >
      {children}
    </Ratio>
  );
}

const fifths = ["A", "E", "B", "F♯", "C♯"];

/** Steps of 3:2, folded back into one octave, leave five marks. */
export function ScaleFigure({ children }: Caption) {
  const left = 40;
  const octave = 400;
  const y = 118;
  const beat = 2.4;
  const up = Math.log2(1.5);
  const place = (i: number) => (i * up) % 1;
  return (
    <Moving
      label="A dot jumps along a line in equal steps, drops back by an octave when it passes the end, and leaves five marks"
      size={[WIDTH, 176]}
      from={beat * 5 - 0.1}
      draw={(t) => {
        const time = t % (beat * 6);
        const step = Math.min(4, Math.floor(time / beat));
        const inside = step < 4 ? (time - step * beat) / beat : 0;
        const from = place(step);
        const over = from + up > 1;
        const jump = ease(inside / 0.42);
        const fold = over ? ease((inside - 0.52) / 0.36) : 0;
        const x = left + (from + up * jump - fold) * octave;
        const lift = Math.sin(Math.PI * jump) * 74;
        const landed = step + (step < 4 && inside > (over ? 0.88 : 0.42) ? 1 : 0);
        return (
          <>
            <path className="line" d={`M${left} ${y}H${left + octave}`} />
            <path className="dotted" d={`M${left + octave} ${y}H${WIDTH - 20}`} />
            <path className="line" d={`M${left + octave} ${y - 9}v18`} />
            <text x={left + octave} y={y + 36} textAnchor="middle" style={{ fillOpacity: 0.5 }}>
              A
            </text>
            <g id="part-step">
              {fifths.slice(0, 4).map((name, i) => {
                const drawn = i < step ? 1 : i > step ? 0 : jump;
                const a = left + place(i) * octave;
                const b = a + up * octave;
                return (
                  <path
                    key={name}
                    className={i === step ? "line second" : "faint"}
                    pathLength={1}
                    strokeDasharray="1 2"
                    strokeDashoffset={n(1 - drawn)}
                    style={{ strokeOpacity: drawn ? 1 : 0 }}
                    d={`M${n(a)} ${y}Q${n((a + b) / 2)} ${y - 148} ${n(b)} ${y}`}
                  />
                );
              })}
            </g>
            <g id="part-five">
              {fifths.map((name, i) => {
                const mark = left + place(i) * octave;
                return (
                  <g key={name} className="appear" data-on={i <= landed || undefined}>
                    <path className="line" d={`M${n(mark)} ${y - 9}v18`} />
                    <text x={n(mark)} y={y + 36} textAnchor="middle">
                      {name}
                    </text>
                  </g>
                );
              })}
            </g>
            <circle className="second" cx={n(x)} cy={n(y - lift)} r={6} />
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** Two notes added together, for a pair that agrees early and a pair that takes long to. */
export function PairsFigure({ children }: Caption) {
  const left = 74;
  const swings = 32;
  const unit = (WIDTH - left - 6) / swings;
  const pairs = [
    { id: "part-fifth", name: "3:2", high: 3, low: 2 },
    { id: "part-semitone", name: "16:15", high: 16, low: 15 },
  ];
  return (
    <Moving
      label="Two pairs of notes added together. One pattern repeats quickly and evenly, the other swells and fades"
      size={[WIDTH, 216]}
      from={2.4}
      draw={(t) => {
        const sweep = left + ((t * 70) % (swings * unit + 60));
        return pairs.map(({ id, name, high, low }, i) => {
          const middle = 52 + i * 112;
          const y = (x: number) => {
            const at = (TAU * (x - left)) / unit;
            return middle - 19 * (Math.cos(at) + Math.cos((at * high) / low));
          };
          const marks = Math.floor(swings / low) + 1;
          return (
            <g key={id} id={id} className={i ? "second" : undefined}>
              <text x={0} y={middle + 5}>
                {name}
              </text>
              <path className="line" d={curve(y, left, left + swings * unit, 1.5)} />
              {Array.from({ length: marks }, (_, k) => {
                const x = left + k * low * unit;
                const glow = sweep < x ? 0 : near(sweep - x, 46);
                return <circle key={k} cx={n(x)} cy={middle + 50} r={n(2.5 + 3 * glow)} />;
              })}
              {sweep <= left + swings * unit && <circle cx={n(sweep)} cy={n(y(sweep))} r={4} />}
            </g>
          );
        });
      }}
    >
      {children}
    </Moving>
  );
}
