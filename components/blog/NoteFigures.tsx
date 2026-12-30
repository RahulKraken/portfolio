"use client";

import { chance, n, path, steps, trace, type Caption, type Point } from "./draw";
import { Drawing } from "./Drawing";

/* Blue is what fits together, orange is what doesn't, or what isn't there. */

const { PI, sin, cos, abs, exp, log2, log10, min, sqrt } = Math;
const range = (count: number) => Array.from({ length: count }, (_, i) => i);

/** Points of a function between two values, already on the page. */
const curve = (from: number, to: number, count: number, at: (value: number) => Point) =>
  trace(steps(from, to, count).map(at));

/* ---------- What a note is ---------- */

/**
 * Air, with something shaking at the left edge: every point is a bit of it, moved a little towards
 * or away from it. Where they are squeezed together they are blue.
 */
export function Air() {
  return (
    <Drawing
      label="Many small points. They stand close together along five curved bands that spread out from the left edge, and further apart between them. The close ones are blue"
      size={[760, 300]}
      narrow={[340, 240]}
      draw={(narrow) => {
        const [wide, high, gap] = narrow ? [340, 240, 10.5] : [760, 300, 12.4];
        const wave = (2 * PI) / (narrow ? 112 : 152);
        const spots = { blue: "", grey: "" };
        for (let row = 0; row * gap < high; row++)
          for (let column = -3; column * gap < wide + 30; column++) {
            const seed = row * 397 + column + 11;
            const x = (column + 0.5 + 0.62 * (chance(seed) - 0.5)) * gap;
            const y = (row + 0.5 + 0.62 * (chance(seed + 5003) - 0.5)) * gap;
            const away = Math.hypot(x + 220, y - high / 2);
            const turn = wave * (away - 220) - 0.4;
            const moved = (0.74 / wave) * sin(turn);
            const [px, py] = [x + (moved * (x + 220)) / away, y + (moved * (y - high / 2)) / away];
            if (px < 4 || px > wide - 4 || py < 4 || py > high - 4) continue;
            spots[cos(turn) < -0.42 ? "blue" : "grey"] += `M${px.toFixed(1)} ${py.toFixed(1)}h0`;
          }
        return (
          <>
            <path className="points" d={spots.grey} style={{ strokeWidth: 3 }} />
            <g className="blue">
              <path className="points now" d={spots.blue} style={{ strokeWidth: 3.6 }} />
            </g>
          </>
        );
      }}
    />
  );
}

/** One row of air at seven moments. A push crosses it, and every bit comes back to its place. */
export function Passing({ children }: Caption) {
  return (
    <Drawing
      label="Seven rows of points, one below the other. In each row the points are squeezed together in one place, in blue, and that place is further to the right in every row. One black point only moves a little to the right and back to a dashed line"
      size={[640, 262]}
      narrow={[350, 262]}
      draw={(narrow) => {
        const [left, right, gap] = narrow ? [46, 344, 8.6] : [58, 630, 12.2];
        const [reach, wide] = narrow ? [14, 22] : [24, 36];
        const count = Math.round((right - left) / gap);
        const home = Math.round(count * 0.47);
        const at = (i: number, moment: number) => {
          const x = left + i * gap;
          const push = left + (right - left) * (0.03 + 0.147 * moment);
          const far = (x - push) / wide;
          const shift = reach * exp(-far * far);
          return { x: x + shift, squeezed: 2 * far * (shift / wide) > 0.26 };
        };
        const y = (moment: number) => 18 + moment * 37;
        return (
          <>
            <path className="dashed" d={`M${n(left + home * gap)} 4V258`} />
            <text className="note" x={0} y={y(0) + 5}>
              first
            </text>
            <text className="note" x={0} y={y(6) + 5}>
              last
            </text>
            {range(7).map((moment) => {
              const all = range(count + 5)
                .map((i) => i - 4)
                .filter((i) => i !== home)
                .map((i) => at(i, moment))
                .filter(({ x }) => x > left - 2 && x < right + 2);
              const spots = (squeezed: boolean) =>
                all
                  .filter((one) => one.squeezed === squeezed)
                  .map(({ x }) => `M${n(x)} ${y(moment)}h0`)
                  .join("");
              return (
                <g key={moment}>
                  <path className="points" d={spots(false)} style={{ strokeWidth: 4 }} />
                  <g className="blue">
                    <path className="points now" d={spots(true)} style={{ strokeWidth: 5.4 }} />
                  </g>
                  <circle className="cut" cx={n(at(home, moment).x)} cy={y(moment)} r={5.5} />
                </g>
              );
            })}
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** How far the skin in the ear is pressed in, for a clap and for a hum. */
export function Again({ children }: Caption) {
  return (
    <Drawing
      label="Two curves. The upper one jumps up and down without any order and dies away. The lower one has the same shape nine times in a row, with a blue point on each top, all equally far apart"
      size={[640, 244]}
      narrow={[350, 244]}
      draw={(narrow) => {
        const [left, right] = narrow ? [8, 342] : [10, 630];
        const wide = right - left;
        const rounds = narrow ? 5 : 9;
        const [top, low] = [72, 190];
        const clap = (x: number) => {
          const t = (x - 0.12) * (narrow ? 0.62 : 1);
          if (t < 0) return 0;
          const mess =
            sin(151 * t) + 0.9 * sin(233 * t + 1.9) + 0.8 * sin(389 * t + 0.4) + sin(97 * t + 2.2);
          return mess * min(1, t / 0.008) * exp(-t / 0.085);
        };
        const hum = (turn: number) =>
          cos(turn) + 0.34 * cos(2 * turn - 0.5) + 0.13 * cos(3 * turn + 0.4);
        const top1 = 0.115;
        const place = (round: number) => left + (wide * (round + 0.5)) / rounds;
        return (
          <>
            <path className="axis" d={`M${left} ${top}H${right}M${left} ${low}H${right}`} />
            <path
              className="line"
              d={curve(0, 1, 900, (x) => [left + wide * x, top - 17 * clap(x)])}
            />
            <path
              className="line"
              d={curve(0, 1, 360, (x) => [
                left + wide * x,
                low - 24 * hum(2 * PI * (rounds * x - 0.5) + top1),
              ])}
            />
            <g className="blue">
              {range(rounds).map((round) => (
                <g key={round}>
                  <path
                    className="dashed"
                    d={`M${n(place(round))} ${n(low - 24 * hum(top1))}V${low + 34}`}
                  />
                  <circle className="cut" cx={n(place(round))} cy={n(low - 24 * hum(top1))} r={5} />
                </g>
              ))}
            </g>
            <text className="note" x={left} y={top - (narrow ? 24 : 14)}>
              a clap
            </text>
            <text className="note" x={left} y={low - 52}>
              a hum
            </text>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** The hum of a man and the voice of a child over the same time. */
export function Faster({ children }: Caption) {
  return (
    <Drawing
      label="Two curves over the same time. The upper one repeats four times, with a blue point on each top. The lower one repeats eleven times, and its blue points are much closer together"
      size={[640, 224]}
      narrow={[350, 224]}
      draw={(narrow) => {
        const [left, right] = narrow ? [8, 342] : [10, 630];
        const wide = right - left;
        const hum = (turn: number) =>
          cos(turn) + 0.34 * cos(2 * turn - 0.5) + 0.13 * cos(3 * turn + 0.4);
        const shift = 0.115;
        const rows = [
          { base: 78, high: 24, rounds: narrow ? 2.8 : 4, name: "a man, 110 in a second" },
          {
            base: 184,
            high: 20,
            rounds: ((narrow ? 2.8 : 4) * 300) / 110,
            name: "a child, 300 in a second",
          },
        ];
        return rows.map(({ base, high, rounds, name }) => {
          const top = n(base - high * hum(shift));
          return (
            <g key={base}>
              <path className="axis" d={`M${left} ${base}H${right}`} />
              <path
                className="line"
                d={curve(0, 1, Math.round(rounds * 44), (x) => [
                  left + wide * x,
                  base - high * hum(2 * PI * (rounds * x - 0.5) + shift),
                ])}
              />
              <g className="blue">
                {range(Math.floor(rounds + 0.5)).map((round) => (
                  <circle
                    key={round}
                    className="cut"
                    cx={n(left + (wide * (round + 0.5)) / rounds)}
                    cy={top}
                    r={5}
                  />
                ))}
              </g>
              <text className="note" x={left} y={n(base - high * hum(shift) - 16)}>
                {name}
              </text>
            </g>
          );
        });
      }}
    >
      {children}
    </Drawing>
  );
}

/** Clicks at a growing rate, and where they melt into a note. */
export function Melt({ children }: Caption) {
  return (
    <Drawing
      label="Upright blue lines along one level line. At the left they are far apart, and to the right they come closer and closer together. A dashed line marks the place where there are about 25 of them in a second"
      size={[640, 148]}
      narrow={[350, 148]}
      draw={(narrow) => {
        const [left, right] = narrow ? [6, 344] : [10, 630];
        const wide = right - left;
        // From `slow` to `fast` in a second, growing by the same factor on every pixel.
        const [slow, fast, first] = narrow ? [6, 85, 40] : [5, 80, 52];
        const grow = Math.log(fast / slow) / wide;
        const passed = (x: number) => (exp(grow * x) - 1) / (grow * first);
        const where = (count: number) => Math.log(1 + count * grow * first) / grow;
        // Halfway between two clicks.
        const melt = left + where(Math.round(passed(Math.log(25 / slow) / grow)) - 0.5);
        const [top, low] = [38, 92];
        return (
          <>
            <path className="axis" d={`M${left} ${low}H${right}`} />
            <path className="dashed" d={`M${n(melt)} 10V${low + 14}`} />
            <g className="blue">
              <path
                className="line fine"
                d={range(Math.floor(passed(wide)) + 1)
                  .map((i) => `M${n(left + where(i))} ${low}V${top}`)
                  .join("")}
              />
            </g>
            <text className="note" x={n((left + melt) / 2)} y={18} textAnchor="middle">
              {narrow ? "single clicks" : "you hear single clicks"}
            </text>
            <text className="note" x={n((melt + right) / 2)} y={18} textAnchor="middle">
              {narrow ? "a note" : "you hear a note"}
            </text>
            <text className="note" x={left} y={low + 34}>
              {narrow ? "slow" : `${slow} in a second`}
            </text>
            <text className="note" x={n(melt)} y={low + 34} textAnchor="middle">
              25
            </text>
            <text className="note" x={right} y={low + 34} textAnchor="end">
              {fast}
            </text>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** A string that swings in one piece, in two and in three. */
export function Ways({ children }: Caption) {
  return (
    <Drawing
      label="Three strings, one below the other, each drawn at both ends of its swing. The first is one long bow, the second two halves with a still point in the middle, the third three pieces with two still points"
      size={[640, 268]}
      narrow={[350, 268]}
      draw={(narrow) => {
        const [left, right] = narrow ? [6, 300] : [10, 540];
        const rows = [
          { y: 54, high: 40 },
          { y: 146, high: 30 },
          { y: 226, high: 24 },
        ];
        return rows.map(({ y, high }, row) => {
          const pieces = row + 1;
          const swing = (size: number) =>
            curve(0, 1, 121, (x) => [
              left + (right - left) * x,
              y - size * high * sin(pieces * PI * x),
            ]);
          return (
            <g key={pieces}>
              <path className="axis" d={`M${left} ${y}H${right}`} />
              <path className="thin" d={swing(-1) + swing(-0.5) + swing(0.5)} />
              <path className="line" d={swing(1)} />
              {range(pieces + 1).map((i) => (
                <circle
                  key={i}
                  className="cut"
                  cx={n(left + ((right - left) * i) / pieces)}
                  cy={y}
                  r={5}
                />
              ))}
              <text className="note strong" x={narrow ? 350 : 640} y={y + 5} textAnchor="end">
                {pieces * 110}
                {narrow ? "" : " a second"}
              </text>
            </g>
          );
        });
      }}
    >
      {children}
    </Drawing>
  );
}

/** The three ways moment by moment, and their sum, which starts again whenever the slowest does. */
export function BackAgain({ children }: Caption) {
  return (
    <Drawing
      label="Four curves, one below the other. The first swings slowly, the second twice as fast, the third three times as fast. The last is all of them together. Blue dashed lines go through all four wherever the first one starts again, and there the last one always has the same high top"
      size={[640, 312]}
      narrow={[350, 312]}
      draw={(narrow) => {
        const [left, right] = narrow ? [8, 304] : [10, 540];
        const rounds = narrow ? 3 : 5;
        const x = (round: number) => left + ((right - left) * (round + 0.25)) / rounds;
        const parts = [1, 0.72, 0.52];
        const rows = [30, 90, 144];
        const base = 246;
        const line = (y: number, high: number, at: (turn: number) => number) =>
          curve(-0.25, rounds - 0.25, 420, (round) => [x(round), y - high * at(2 * PI * round)]);
        const all = (turn: number) =>
          parts.reduce((sum, size, i) => sum + size * cos((i + 1) * turn), 0);
        return (
          <>
            <path
              className="axis"
              d={[...rows, base].map((y) => `M${left} ${y}H${right}`).join("")}
            />
            <g className="blue">
              {range(rounds).map((round) => (
                <path key={round} className="dashed" d={`M${n(x(round))} 6V${base + 44}`} />
              ))}
            </g>
            {rows.map((y, i) => (
              <g key={y}>
                <path className="line" d={line(y, 21 * parts[i], (turn) => cos((i + 1) * turn))} />
                <text className="note strong" x={narrow ? 350 : 640} y={y + 5} textAnchor="end">
                  {(i + 1) * 110}
                  {narrow ? "" : " a second"}
                </text>
              </g>
            ))}
            <path className="line" d={line(base, 21, all)} />
            <text className="note strong" x={narrow ? 350 : 640} y={base + 5} textAnchor="end">
              {narrow ? "all" : "all together"}
            </text>
            <g className="blue">
              {range(rounds).map((round) => (
                <g key={round}>
                  {[...rows.map((y, i) => y - 21 * parts[i]), base - 21 * all(0)].map((y) => (
                    <circle key={y} className="cut" cx={n(x(round))} cy={n(y)} r={5} />
                  ))}
                </g>
              ))}
            </g>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** Two walkers side by side: two steps for one always meet, and a little more than one hardly ever. */
export function Steps({ children }: Caption) {
  return (
    <Drawing
      label="Three rows of points. The points in the middle row are the slow steps. The upper row has two points for each of them, in blue, and every second one is joined to a step in the middle. The lower row, in orange, has slightly more points than the middle one, and only the first and the last are joined to it"
      size={[640, 250]}
      narrow={[350, 250]}
      draw={(narrow) => {
        const [left, right] = narrow ? [10, 340] : [12, 628];
        const count = narrow ? 5 : 10;
        const x = (step: number) => left + ((right - left) * step) / count;
        const [top, middle, low] = [44, 132, 220];
        const quick = range(count * 2 + 1).map((i) => i / 2);
        const near = range(count + 2).map((i) => (i * count) / (count + 1));
        return (
          <>
            <path
              className="axis"
              d={[top, middle, low].map((y) => `M${left} ${y}H${right}`).join("")}
            />
            <g className="blue">
              {range(count + 1).map((step) => (
                <path key={step} className="line" d={`M${n(x(step))} ${top}V${middle}`} />
              ))}
              {quick.map((step) => (
                <circle key={step} className="cut" cx={n(x(step))} cy={top} r={5} />
              ))}
            </g>
            <g className="orange">
              {[0, count].map((step) => (
                <path key={step} className="line" d={`M${n(x(step))} ${low}V${middle}`} />
              ))}
              {near.map((step) => (
                <circle key={step} className="cut" cx={n(x(step))} cy={low} r={5} />
              ))}
            </g>
            {range(count + 1).map((step) => (
              <circle key={step} className="cut" cx={n(x(step))} cy={middle} r={5.5} />
            ))}
            <text className="note" x={left - 4} y={top - 18}>
              the child, two steps for one
            </text>
            <text className="note" x={left + 6} y={middle - 16}>
              the man
            </text>
            <text className="note" x={left + 8} y={low - 18}>
              a child who is only a little faster
            </text>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** The real shape of a string pulled up at `at`, `t` of a round trip later. */
function pulled(x: number, t: number, at: number) {
  const corner = (y: number) => {
    const wrapped = ((((y + 1) % 2) + 2) % 2) - 1;
    const size = abs(wrapped);
    return Math.sign(wrapped) * (size < at ? size / at : (1 - size) / (1 - at));
  };
  return (corner(x - 2 * t) + corner(x + 2 * t)) / 2;
}

/** A string let go in the middle, at nine moments of half a round trip. */
export function LetGoOf({ children }: Caption) {
  return (
    <Drawing
      label="Nine shapes of a string over one another. It starts as one corner in the middle. The top gets flat, the two new corners run to the ends, and it comes out below as one corner again"
      size={[640, 232]}
      narrow={[350, 220]}
      draw={(narrow) => {
        const [left, right, middle, high] = narrow ? [6, 344, 110, 92] : [10, 630, 116, 98];
        const shape = (t: number) =>
          curve(0, 1, 120, (x) => [left + (right - left) * x, middle - high * pulled(x, t, 0.5)]);
        return (
          <>
            <path className="axis" d={`M${left} ${middle}H${right}`} />
            {range(9)
              .slice(1)
              .map((i) => (
                <path key={i} className="thin" d={shape(i / 16)} />
              ))}
            <path className="line" d={shape(0)} />
            <g className="blue">
              <path className="line" d={shape(3 / 16)} />
              {[-1, 1].map((side) => (
                <circle
                  key={side}
                  className="cut"
                  cx={n(left + (right - left) * (0.5 + (side * 3) / 8))}
                  cy={n(middle - high * pulled(0.875, 3 / 16, 0.5))}
                  r={5.5}
                />
              ))}
            </g>
            <circle className="cut" cx={(left + right) / 2} cy={middle - high} r={5.5} />
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** How strong each part of the stack is, for a string pulled in the middle and near its end. */
export function Stacks({ children }: Caption) {
  const strength = (part: number, at: number) =>
    abs(sin(part * PI * at)) / part ** 2 / at / (1 - at);
  return (
    <Drawing
      label="Two rows of twelve lines, for the ways a string swings, at 110, 220, 330 and so on. Pulled in the middle, every second line is missing and the others shrink fast. Pulled near the end all are there and stay longer"
      size={[640, 268]}
      narrow={[350, 268]}
      draw={(narrow) => {
        const [left, right] = narrow ? [12, 338] : [16, 616];
        const x = (part: number) => left + ((right - left) * (part - 1)) / 11;
        const row = (base: number, at: number, name: string) => (
          <>
            <text className="note" x={right} y={base - 74} textAnchor="end">
              {name}
            </text>
            <path className="axis" d={`M${left - 8} ${base}H${right + 8}`} />
            {range(12).map((i) => {
              const size = 88 * sqrt(strength(i + 1, at) / strength(1, at));
              const gone = strength(i + 1, at) < 1e-9;
              return gone ? (
                <circle key={i} className="cut" cx={n(x(i + 1))} cy={base} r={3} />
              ) : (
                <g key={i} className={(i + 1) % 2 ? undefined : "blue"}>
                  <path className="line" d={`M${n(x(i + 1))} ${base}V${n(base - size)}`} />
                  <circle className="cut" cx={n(x(i + 1))} cy={n(base - size)} r={4} />
                </g>
              );
            })}
          </>
        );
        return (
          <>
            {row(104, 0.5, "pulled in the middle")}
            {row(230, 0.08, "pulled near the end")}
            {(narrow ? [1, 4, 8, 12] : [1, 2, 4, 8, 12]).map((part) => (
              <text
                key={part}
                className="note"
                x={n(x(part))}
                y={254}
                textAnchor={part === 1 ? "start" : part === 12 ? "end" : "middle"}
              >
                {(part * 110).toLocaleString("en-US")}
              </text>
            ))}
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** What is in the mix of a note of 110, and of one twice as fast: all of the second is in the first. */
export function Shared({ children }: Caption) {
  return (
    <Drawing
      label="Two rows of points on one scale. The lower row has a point at 110, 220, 330 and so on. The upper row has one at 220, 440, 660, and a blue line joins each of them to the point below it"
      size={[640, 196]}
      narrow={[350, 196]}
      draw={(narrow) => {
        const [left, right] = narrow ? [10, 340] : [12, 628];
        const count = narrow ? 8 : 12;
        const x = (part: number) => left + ((right - left) * (part - 0.35)) / (count + 0.1);
        const [top, low] = [44, 138];
        const parts = range(count).map((i) => i + 1);
        return (
          <>
            <path className="axis" d={`M${left} ${top}H${right}M${left} ${low}H${right}`} />
            <g className="blue">
              {parts
                .filter((part) => part % 2 === 0)
                .map((part) => (
                  <g key={part}>
                    <path className="line" d={`M${n(x(part))} ${top}V${low}`} />
                    <circle className="cut" cx={n(x(part))} cy={top} r={5} />
                  </g>
                ))}
            </g>
            {parts.map((part) => (
              <g key={part}>
                <circle className="cut" cx={n(x(part))} cy={low} r={5} />
                {(!narrow || part % 2 === 1 || part === count) && (
                  <text className="note" x={n(x(part))} y={low + 30} textAnchor="middle">
                    {(part * 110).toLocaleString("en-US")}
                  </text>
                )}
              </g>
            ))}
            <text className="note" x={left - 4} y={top - 18}>
              the child
            </text>
            <text className="note" x={left - 4} y={low - 18}>
              the man
            </text>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** Every A on a scale of frequencies, and the same ones by how they sound. */
export function Doublings({ children }: Caption) {
  const all = range(8).map((i) => 27.5 * 2 ** i);
  return (
    <Drawing
      label="Eight points on two lines, joined by curves. On the upper line, a scale of frequencies, they crowd together at the left and get further and further apart. On the lower line they are at equal distances"
      size={[640, 214]}
      narrow={[350, 214]}
      draw={(narrow) => {
        const [left, right] = narrow ? [8, 334] : [12, 612];
        const [top, low] = [44, 164];
        const upper = (hz: number) => left + ((right - left) * hz) / 3520;
        const lower = (i: number) => left + ((right - left) * i) / 7;
        return (
          <>
            <path className="axis" d={`M${left} ${top}H${right}M${left} ${low}H${right}`} />
            {all.map((hz, i) => (
              <path
                key={hz}
                className="thin"
                d={path([
                  [upper(hz), top],
                  [upper(hz), top + 66],
                  [lower(i), low - 66],
                  [lower(i), low],
                ])}
              />
            ))}
            {[1760, 3520].map((hz) => (
              <text
                key={hz}
                className="note"
                x={n(upper(hz))}
                y={top - 16}
                textAnchor={hz === 3520 ? "end" : "middle"}
              >
                {hz === 3520 ? "3,520 Hz" : "1,760"}
              </text>
            ))}
            {all.map((hz, i) => (
              <text
                key={hz}
                className="note"
                x={n(lower(i))}
                y={low + 28 + (narrow && i % 2 ? 17 : 0)}
                textAnchor={i === 7 ? "end" : i ? "middle" : "start"}
              >
                {hz.toLocaleString("en-US")}
              </text>
            ))}
            <g className="blue">
              {all.map((hz, i) => (
                <g key={hz}>
                  <circle className="cut" cx={n(upper(hz))} cy={top} r={4.5} />
                  <circle className="cut" cx={n(lower(i))} cy={low} r={4.5} />
                </g>
              ))}
            </g>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/* ---------- Why there are twelve ---------- */

const fifth = log2(1.5);

/** One round is an octave, one straight line is a step of 3/2. After 5, 7 and 12 it nearly closes. */
export function NearlyBack() {
  return (
    <Drawing
      label="Three circles. In each a line jumps by the same angle again and again: five times, seven times and twelve times. Each time it ends close to where it began, and the piece that is missing, in orange, is smallest after twelve"
      size={[760, 300]}
      narrow={[340, 340]}
      draw={(narrow) => {
        const all = narrow
          ? [
              { count: 5, x: 78, y: 78, r: 70 },
              { count: 7, x: 262, y: 78, r: 70 },
              { count: 12, x: 170, y: 242, r: 92 },
            ]
          : [
              { count: 5, x: 128, y: 160, r: 88 },
              { count: 7, x: 342, y: 160, r: 104 },
              { count: 12, x: 602, y: 150, r: 134 },
            ];
        return all.map(({ count, x, y, r }) => {
          const place = (i: number, size = r): Point => {
            const angle = 2 * PI * ((i * fifth) % 1);
            return [x + size * sin(angle), y - size * cos(angle)];
          };
          const [ax, ay] = place(0);
          const [bx, by] = place(count);
          const off = (count * fifth) % 1;
          return (
            <g key={count}>
              <circle className="axis" cx={x} cy={y} r={r} style={{ fill: "none" }} />
              <path className="line" d={trace(range(count + 1).map((i) => place(i)))} />
              <path
                className="orange line"
                style={{ strokeWidth: 3.5 }}
                d={`M${n(ax)} ${n(ay)}A${r} ${r} 0 0 ${off < 0.5 ? 1 : 0} ${n(bx)} ${n(by)}`}
              />
              {range(count)
                .slice(1)
                .map((i) => (
                  <circle
                    key={i}
                    className="cut"
                    cx={n(place(i)[0])}
                    cy={n(place(i)[1])}
                    r={count === 12 ? 4.5 : 4}
                  />
                ))}
              <g className="blue">
                <circle className="cut" cx={n(ax)} cy={n(ay)} r={6} />
              </g>
              <g className="orange">
                <circle className="cut" cx={n(bx)} cy={n(by)} r={5} />
              </g>
            </g>
          );
        });
      }}
    />
  );
}

/** How far the nearest of `count` equal steps is from 3/2, in hundredths of a semitone. */
export function HowClose({ children }: Caption) {
  const off = (count: number) => {
    const x = count * fifth;
    return (abs(x - Math.round(x)) * 1200) / count;
  };
  const all = range(47).map((i) => i + 7);
  let best = Infinity;
  const records = all.filter((count) => {
    if (off(count) >= best - 0.01) return false;
    best = off(count);
    return true;
  });
  return (
    <Drawing
      label="Points for every number of equal steps from 7 to 53, by how far the nearest step is from three to two. 12 is the first one that almost touches zero, and only 29, 41 and 53 are better"
      size={[640, 246]}
      narrow={[350, 246]}
      draw={(narrow) => {
        const [left, right, top, base] = [12, narrow ? 336 : 616, 16, 206];
        const x = (count: number) => left + ((right - left) * (count - 7)) / 46;
        const y = (cents: number) => base - ((base - top) * cents) / 50;
        return (
          <>
            <path className="axis" d={`M${left - 6} ${base}H${right + 8}`} />
            <path
              className="thin"
              d={trace(all.map((count): Point => [x(count), y(off(count))]))}
            />
            {all.map((count) => (
              <circle
                key={count}
                className="cut"
                cx={n(x(count))}
                cy={n(y(off(count)))}
                r={narrow ? 2.6 : 3.4}
              />
            ))}
            <g className="blue">
              <circle className="cut" cx={n(x(12))} cy={n(y(off(12)))} r={6.5} />
            </g>
            {records
              .filter((count) => count > 7)
              .map((count) => (
                <text
                  key={count}
                  className={count === 12 ? "note strong blue" : "note"}
                  x={n(x(count))}
                  y={base + 24}
                  textAnchor="middle"
                >
                  {count}
                </text>
              ))}
            <text className="note" x={left - 6} y={base + 24}>
              7
            </text>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

const names = ["F", "C", "G", "D", "A", "E", "B", "F♯", "C♯", "G♯", "D♯", "A♯"];

/** The first seven of the chain, put in order of height. */
export function InOrder({ children }: Caption) {
  return (
    <Drawing
      label="Above, twelve notes in a chain, each three to two above the one before: F, C, G, D, A, E, B and five more. The first seven are blue. Curves lead from them to their places in an octave below, where the gaps between them are big, big, small, big, big, big, small"
      size={[640, 246]}
      narrow={[350, 246]}
      draw={(narrow) => {
        const [left, right] = narrow ? [12, 338] : [20, 616];
        const [top, low] = [50, 192];
        const upper = (i: number) => left + ((right - left) * i) / 11;
        const height = (i: number) => (5 + 7 * i) % 12;
        const lower = (step: number) => left + ((right - left) * step) / 12;
        const link = (i: number, step: number) =>
          path([
            [upper(i), top],
            [upper(i), top + 72],
            [lower(step), low - 72],
            [lower(step), low],
          ]);
        return (
          <>
            <path className="axis" d={`M${left} ${top}H${right}M${left} ${low}H${right}`} />
            {range(13).map((step) => (
              <path key={step} className="axis" d={`M${n(lower(step))} ${low - 4}v8`} />
            ))}
            {names.map((name, i) => (
              <g key={name} className={i < 7 ? "blue" : undefined}>
                {i < 7 && <path className="line" d={link(i, height(i))} />}
                {i === 1 && <path className="thin" d={link(i, 12)} />}
                <circle className="cut" cx={n(upper(i))} cy={top} r={5} />
                <text className="note strong" x={n(upper(i))} y={top - 18} textAnchor="middle">
                  {name}
                </text>
              </g>
            ))}
            <g className="blue">
              {[...range(7).map(height), 12].map((step) => (
                <g key={step}>
                  <circle className="cut" cx={n(lower(step))} cy={low} r={5} />
                  <text className="note strong" x={n(lower(step))} y={low + 30} textAnchor="middle">
                    {names[range(12).find((i) => height(i) === step % 12) ?? 0]}
                  </text>
                </g>
              ))}
            </g>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** The same seven notes, begun at each of them. */
export function SevenStarts({ children }: Caption) {
  const notes = [0, 2, 4, 5, 7, 9, 11];
  const marked = [0, 5];
  return (
    <Drawing
      label="Seven rows of points. Each row holds the same pattern of large and small gaps, but starts one note later, so the small gaps wander to the left. The first and the sixth row are blue and orange"
      size={[640, 250]}
      narrow={[350, 250]}
      draw={(narrow) => {
        const [left, right, top, gap] = [narrow ? 34 : 40, narrow ? 340 : 616, 14, 36];
        const x = (step: number) => left + ((right - left) * step) / 12;
        return notes.map((start, row) => {
          const y = top + row * gap;
          const all = [...notes.map((_, i) => (notes[(row + i) % 7] - start + 12) % 12), 12];
          return (
            <g
              key={start}
              className={row === marked[0] ? "blue" : row === marked[1] ? "orange" : undefined}
            >
              <path className="axis" d={`M${left} ${y}H${right}`} />
              <text className="note strong" x={0} y={y + 5}>
                {names[range(12).find((i) => (5 + 7 * i) % 12 === start) ?? 0]}
              </text>
              {all.map((step) => (
                <circle key={step} className="cut" cx={n(x(step))} cy={y} r={5} />
              ))}
            </g>
          );
        });
      }}
    >
      {children}
    </Drawing>
  );
}

/* ---------- Why some notes fight ---------- */

/**
 * One second of two notes, to the right, and how many swings they are apart, from 0 at the top to
 * 12 at the bottom. Blue is where they push together, orange where they cancel out.
 */
export function Meetings() {
  return (
    <Drawing
      label="Blue and orange curves in turn, fanning out from the upper left. At the lower edge they stand close together at even distances, further up they are further apart, and at the top there are none. One level line crosses four of each, marked with points"
      size={[760, 300]}
      narrow={[340, 300]}
      draw={(narrow) => {
        const [left, right, top, low] = [6, narrow ? 334 : 754, 6, 294];
        const x = (t: number) => left + (right - left) * t;
        const y = (apart: number) => top + ((low - top) * apart) / 12;
        const meeting = (k: number) => curve(k, 12, 70, (apart) => [x(k / apart), y(apart)]);
        const four = range(4);
        return (
          <>
            <path className="axis" d={`M${left} ${top}H${right}M${left} ${n(y(4))}H${right}`} />
            <g className="orange">
              {range(12).map((i) => (
                <path key={i} className="line fine" d={meeting(i + 0.5)} />
              ))}
            </g>
            <g className="blue">
              <path className="line" d={`M${left} ${top}V${low}`} />
              {range(12).map((i) => (
                <path key={i} className="line fine" d={meeting(i + 1)} />
              ))}
              {[0, ...four.map((i) => i + 1)].map((k) => (
                <circle key={k} className="cut" cx={n(x(k / 4))} cy={n(y(4))} r={5} />
              ))}
            </g>
            <g className="orange">
              {four.map((i) => (
                <circle key={i} className="cut" cx={n(x((i + 0.5) / 4))} cy={n(y(4))} r={5} />
              ))}
            </g>
          </>
        );
      }}
    />
  );
}

/** Plomp and Levelt's measurements for two pure tones, as Sethares wrote them down in 1993. */
function rough(low: number, high: number, loud = 1) {
  const x = (0.24 / (0.0207 * low + 18.96)) * (high - low);
  return loud * (exp(-3.51 * x) - exp(-5.75 * x));
}

/** The same for two notes with eight parts each. A `stretch` of 2 is how a string does it. */
function fight(cents: number, stretch: number) {
  const parts = range(8).map((i) => ({ hz: 261.63 * stretch ** log2(i + 1), loud: 0.88 ** i }));
  const all = [...parts, ...parts.map(({ hz, loud }) => ({ hz: hz * 2 ** (cents / 1200), loud }))];
  let sum = 0;
  for (let i = 0; i < all.length; i++)
    for (let k = 0; k < i; k++) {
      const [a, b] = all[i].hz < all[k].hz ? [all[i], all[k]] : [all[k], all[i]];
      sum += rough(a.hz, b.hz, min(a.loud, b.loud));
    }
  return sum;
}

/**
 * Lines of equal roughness for all chords of three notes on one lowest note, from calm to rough.
 * Across is the distance from the first to the second, from 1 to 15 semitones, up the one from the
 * second to the third, from 1 to 7. 100 is a semitone.
 */
const levels = [
  "M1500 218C1498 217 1495 216 1490 216 1485 216 1476 216 1470 217 1464 217 1461 218 1457 220 1452 222 1446 227 1442 230 1439 233 1439 237 1438 240 1437 243 1437 246 1438 250 1438 254 1439 259 1440 262 1441 266 1444 267 1443 270 1443 273 1444 275 1439 280 1434 285 1417 295 1412 300 1406 305 1405 307 1406 310 1408 313 1416 317 1420 319 1424 321 1425 320 1430 320 1435 320 1444 319 1450 317 1456 315 1463 313 1466 310 1470 307 1471 305 1470 300 1468 295 1460 285 1459 280 1458 275 1458 276 1465 270 1472 264 1494 247 1500 242M1200 239C1195 239 1188 293 1186 310 1185 327 1190 333 1191 340 1192 347 1193 342 1191 350 1189 358 1181 382 1179 390 1177 398 1179 397 1180 400 1180 403 1181 406 1183 410 1184 414 1188 423 1190 426 1192 429 1195 428 1196 430 1198 432 1199 437 1200 437 1201 437 1199 436 1202 430 1204 424 1213 408 1216 400 1220 392 1222 390 1221 380 1221 370 1215 352 1214 340 1213 328 1218 327 1215 310 1213 293 1205 239 1200 239M1500 371C1498 372 1490 377 1486 380 1482 383 1479 383 1475 390 1471 397 1467 412 1462 420 1457 428 1453 433 1446 440 1440 447 1433 452 1422 460 1411 468 1388 483 1379 490 1371 497 1372 497 1370 500 1368 503 1366 507 1365 510 1364 513 1364 517 1363 520 1363 523 1362 527 1363 530 1363 533 1365 538 1368 540 1371 542 1373 541 1380 540 1387 538 1398 533 1407 530 1415 527 1424 525 1430 523 1436 522 1437 522 1440 522 1443 522 1447 522 1450 523 1453 524 1459 527 1461 530 1463 533 1463 537 1463 540 1463 543 1464 542 1460 550 1455 558 1443 577 1437 590 1431 603 1428 620 1425 630 1421 640 1418 645 1415 650 1411 655 1415 653 1404 660 1394 667 1362 683 1351 690 1341 697 1342 698 1340 700M1200 448C1195 445 1193 458 1190 464 1187 469 1185 474 1183 480 1181 486 1178 495 1177 500 1176 505 1176 502 1178 510 1180 518 1186 540 1190 550 1194 559 1197 568 1200 567 1203 566 1206 553 1210 543 1214 533 1219 517 1221 510 1223 503 1223 503 1223 500 1223 497 1222 493 1221 490 1221 487 1221 487 1217 480 1214 473 1205 450 1200 448M1500 480C1497 480 1485 482 1480 480 1475 478 1472 474 1470 470 1468 467 1470 463 1470 460 1471 457 1472 453 1474 450 1476 447 1477 445 1481 440 1486 435 1497 426 1500 423M945 700C941 696 926 683 920 679 914 674 913 675 910 674 907 673 903 672 900 672 897 671 893 672 890 672 887 673 885 673 880 676 875 679 864 686 859 690 854 694 852 698 850 700M1229 700C1229 698 1230 693 1230 690 1229 687 1228 683 1227 680 1225 677 1223 674 1220 671 1217 669 1213 666 1210 665 1207 664 1203 664 1200 665 1197 667 1195 669 1190 674 1185 680 1176 696 1173 700",
  "M1500 175C1495 175 1480 175 1470 173 1460 171 1447 163 1440 161 1433 159 1435 159 1430 160 1425 161 1417 164 1410 167 1403 170 1395 174 1387 180 1380 186 1371 193 1364 200 1358 207 1352 213 1348 220 1344 227 1340 235 1338 240 1336 245 1336 247 1337 250 1337 253 1336 257 1340 260 1344 263 1357 267 1361 270 1366 273 1367 273 1366 280 1364 287 1355 303 1354 310 1352 317 1354 316 1357 320 1360 324 1363 328 1370 333 1377 338 1393 346 1398 350 1403 354 1399 353 1400 354 1401 356 1408 357 1406 360 1404 363 1394 367 1390 370 1386 374 1380 377 1381 380 1381 383 1384 387 1392 390 1401 393 1422 394 1430 397 1438 401 1438 406 1440 409 1442 411 1440 411 1440 413 1440 415 1441 415 1439 420 1436 425 1431 433 1425 440 1419 447 1413 452 1403 460 1392 468 1369 483 1361 490 1353 497 1355 493 1352 500 1350 507 1348 520 1346 530 1343 540 1337 553 1336 560 1334 567 1336 568 1337 570 1337 572 1338 572 1340 572 1342 572 1342 573 1350 571 1358 569 1382 561 1390 559 1398 557 1397 557 1400 559 1403 561 1405 567 1406 570 1407 573 1407 570 1405 580 1403 590 1397 618 1394 630 1391 642 1388 645 1385 650 1382 655 1380 657 1376 660 1373 663 1371 665 1363 670 1355 675 1337 685 1329 690 1322 695 1320 698 1318 700M1200 199C1197 200 1192 209 1190 214 1188 219 1189 214 1186 230 1184 246 1176 290 1175 310 1174 330 1181 338 1180 350 1180 362 1174 372 1172 380 1170 388 1169 390 1170 400 1171 410 1178 432 1179 440 1181 448 1180 447 1180 450 1180 453 1181 453 1179 460 1177 467 1169 483 1167 490 1165 497 1163 492 1165 500 1166 508 1173 527 1176 540 1179 553 1181 569 1183 580 1185 591 1187 600 1190 607 1193 615 1197 627 1200 626 1203 624 1206 613 1210 598 1214 584 1217 556 1221 540 1225 524 1232 508 1234 500 1236 492 1235 497 1233 490 1230 483 1223 468 1220 460 1217 452 1216 447 1216 440 1216 433 1216 428 1219 420 1221 412 1227 397 1229 390 1231 383 1231 387 1231 380 1231 373 1229 360 1229 350 1229 340 1231 332 1230 320 1228 308 1223 293 1221 280 1220 267 1220 250 1219 240 1218 230 1218 226 1216 220 1214 214 1213 208 1210 204 1207 200 1203 197 1200 199M1446 350C1454 347 1473 343 1480 341 1487 340 1488 340 1490 341 1492 343 1496 347 1494 350 1493 353 1487 357 1481 360 1475 363 1467 365 1460 365 1453 366 1445 364 1440 363 1435 362 1430 362 1431 360 1432 358 1438 353 1446 350M710 480C707 479 704 481 700 484 696 487 689 496 687 500 684 504 683 507 684 510 685 513 687 519 690 520 693 522 697 520 700 518 703 516 707 513 710 510 713 507 714 503 716 500 718 497 720 493 719 490 718 487 713 481 710 480M890 490C886 492 880 497 878 500 875 503 875 506 876 510 876 514 878 521 880 527 882 533 885 547 890 547 895 548 904 534 909 530 914 526 915 525 920 524 925 522 925 520 940 519 955 518 997 518 1010 518 1023 518 1016 517 1021 520 1026 523 1035 532 1040 534 1045 536 1044 534 1051 530 1058 526 1076 515 1083 510 1089 505 1091 503 1090 500 1090 497 1088 495 1080 494 1072 494 1052 496 1040 495 1028 494 1018 490 1010 489 1002 487 1003 486 990 487 977 487 945 490 930 491 915 491 907 489 900 488 893 488 894 488 890 490M743 700C741 698 738 694 733 690 727 686 715 680 710 678 705 676 703 677 700 678 697 680 694 681 690 685 686 689 680 697 678 700M1049 700C1047 698 1041 692 1037 690 1034 688 1035 689 1030 688 1025 687 1022 685 1010 684 998 682 971 680 960 678 949 675 949 674 944 670 939 666 936 659 930 657 924 654 917 653 910 653 903 652 905 645 890 653 875 661 834 692 823 700M1238 700C1239 698 1240 695 1239 690 1238 685 1237 677 1232 670 1228 663 1215 652 1210 647 1205 642 1202 641 1200 641 1198 642 1199 645 1197 650 1194 655 1190 662 1185 670 1179 678 1168 695 1164 700",
  "M1500 157C1497 157 1487 156 1480 154 1473 152 1465 148 1460 146 1455 144 1453 144 1450 144 1447 144 1445 144 1440 145 1435 146 1430 146 1420 150 1410 155 1393 164 1383 170 1373 176 1367 181 1360 187 1353 194 1345 203 1339 210 1333 217 1330 223 1326 230 1322 237 1320 242 1316 250 1313 258 1309 272 1305 280 1301 288 1294 295 1294 300 1293 305 1296 306 1300 308 1304 311 1312 310 1320 316 1328 321 1341 334 1346 340 1351 346 1351 347 1351 350 1352 353 1352 355 1350 360 1347 365 1338 375 1336 380 1334 385 1335 387 1337 390 1339 393 1344 397 1349 400 1355 403 1362 405 1370 408 1378 410 1394 414 1400 416 1406 418 1407 418 1409 420 1411 422 1412 427 1411 430 1410 433 1408 437 1405 440 1403 443 1400 447 1396 450 1393 453 1394 453 1385 460 1375 467 1349 483 1340 490 1332 497 1334 493 1333 500 1332 507 1334 523 1334 530 1334 537 1335 532 1331 540 1328 548 1316 572 1313 580 1310 588 1310 588 1311 590 1312 592 1312 595 1320 595 1328 594 1352 589 1360 588 1368 587 1367 588 1370 590 1373 592 1374 597 1375 600 1376 603 1376 605 1376 610 1376 615 1376 623 1374 630 1372 637 1369 645 1366 650 1363 655 1361 657 1358 660 1355 663 1354 665 1346 670 1338 675 1320 685 1312 690 1304 695 1302 698 1300 700M890 297C887 299 883 302 880 306 877 310 872 316 871 320 870 324 871 328 873 330 875 332 878 332 882 330 885 328 892 323 895 320 899 317 901 313 903 310 905 307 908 303 907 300 907 297 903 293 900 293 897 292 893 295 890 297M700 476C696 479 690 486 686 490 683 494 682 497 680 500 678 503 677 507 676 510 675 513 675 517 675 520 676 523 678 526 680 528 682 530 687 530 690 530 693 530 697 529 700 527 703 525 706 523 710 518 714 514 720 505 723 500 726 495 726 493 726 490 727 487 728 483 727 480 726 477 723 473 720 472 717 471 713 471 710 472 707 472 704 473 700 476M937 580C939 578 939 575 940 575 941 575 943 578 943 580 943 582 943 587 941 590 939 593 934 598 932 600 930 602 931 602 930 602 929 602 929 602 929 600 929 598 928 593 930 590 931 587 935 582 937 580M1076 700C1075 698 1074 693 1069 690 1065 687 1057 683 1050 680 1043 678 1040 676 1030 674 1020 671 1000 668 990 666 980 664 976 663 972 660 969 657 970 653 971 650 971 647 967 650 977 640 987 630 1014 607 1029 590 1044 573 1054 555 1069 540 1084 525 1109 508 1118 500 1126 492 1120 493 1119 490 1117 487 1113 484 1110 482 1107 481 1108 480 1100 479 1092 479 1077 481 1060 479 1043 477 1014 470 1000 469 986 467 985 469 974 470 962 471 944 475 930 476 916 477 898 476 890 477 882 478 883 480 880 482 877 484 873 487 870 490 867 493 865 497 864 500 862 503 862 503 862 510 862 517 865 527 866 540 866 553 865 575 865 590 866 605 870 622 871 630 871 638 871 637 870 640 870 643 869 647 867 650 866 653 864 657 861 660 859 663 855 667 851 670 847 673 845 674 840 676 835 679 830 682 820 684 810 687 792 691 780 691 768 692 762 691 750 687 738 683 718 670 710 667 702 664 705 665 700 668 695 671 685 680 680 686 675 691 671 698 669 700M1248 700C1248 698 1249 696 1248 690 1247 684 1245 672 1240 664 1235 656 1223 646 1220 640 1216 634 1217 633 1216 630 1216 627 1214 635 1216 620 1218 605 1224 560 1229 540 1234 520 1243 508 1246 500 1248 492 1247 497 1244 490 1241 483 1232 468 1228 460 1225 452 1225 445 1225 440 1224 435 1224 435 1225 430 1226 425 1227 417 1229 410 1232 403 1236 400 1238 390 1239 380 1238 359 1240 347 1242 336 1249 327 1249 320 1249 313 1243 313 1240 307 1237 300 1232 293 1230 280 1228 267 1228 242 1227 230 1226 218 1224 215 1223 210 1222 205 1221 204 1219 200 1217 196 1213 188 1210 186 1207 183 1203 181 1200 183 1197 184 1192 191 1190 194 1188 197 1189 196 1187 200 1186 204 1183 213 1181 220 1179 227 1178 230 1177 240 1175 250 1174 268 1172 280 1170 292 1166 298 1166 310 1166 322 1172 342 1173 350 1174 358 1173 353 1171 360 1170 367 1164 382 1162 390 1161 398 1161 400 1163 410 1164 420 1170 441 1170 451 1170 461 1168 463 1165 470 1163 477 1156 485 1153 490 1151 495 1149 492 1151 500 1153 508 1163 525 1167 540 1171 555 1172 575 1176 590 1179 605 1184 620 1185 630 1187 640 1187 643 1186 650 1184 657 1183 662 1178 670 1173 678 1160 695 1156 700",
  "M1500 140C1495 139 1478 132 1470 130 1462 129 1459 129 1450 130 1441 132 1432 134 1419 140 1405 146 1382 157 1370 164 1358 171 1354 174 1347 180 1339 186 1332 193 1326 200 1320 207 1318 208 1312 220 1305 232 1291 260 1286 270 1281 280 1283 275 1280 278 1277 281 1273 284 1270 286 1267 288 1263 290 1260 290 1257 290 1252 289 1250 287 1248 286 1246 283 1245 280 1244 277 1244 280 1242 270 1241 260 1240 233 1237 220 1234 207 1230 198 1225 190 1221 182 1214 174 1210 170 1206 166 1203 167 1200 168 1197 170 1194 171 1190 178 1186 185 1180 200 1176 210 1173 220 1171 228 1169 240 1166 252 1165 268 1162 280 1159 292 1154 303 1153 310 1151 317 1152 316 1153 320 1154 324 1158 331 1160 336 1162 341 1162 346 1163 350 1163 354 1163 355 1161 360 1160 365 1154 375 1152 380 1150 385 1150 385 1150 391 1150 398 1151 410 1151 420 1151 430 1151 443 1150 450 1149 457 1146 458 1144 460 1143 462 1152 462 1140 462 1128 463 1084 464 1070 464 1056 463 1065 465 1055 460 1045 455 1019 439 1010 435 1001 431 1012 433 1000 437 988 440 953 454 940 458 927 462 927 461 920 461 913 462 905 461 900 462 895 462 893 462 890 464 887 465 886 464 880 469 874 473 862 485 857 490 852 495 852 497 850 500 849 503 848 503 848 510 848 517 851 527 850 540 850 553 846 573 845 590 845 607 848 630 848 640 848 650 847 647 845 650 844 653 842 657 838 660 834 663 825 668 820 670 815 672 817 671 810 672 803 674 788 676 780 677 772 677 767 677 760 676 753 675 748 675 740 671 732 667 717 654 710 651 703 648 709 645 700 653 691 662 664 692 656 700M940 258C933 261 908 275 900 279 892 284 894 283 890 286 886 290 879 296 875 300 872 304 870 305 867 310 864 315 859 325 858 330 856 335 856 337 856 340 857 343 858 346 860 347 862 349 867 348 870 347 873 346 877 345 880 343 883 341 886 340 890 336 894 332 901 326 906 320 912 314 915 310 921 300 927 290 939 267 942 260 945 253 947 255 940 258M1266 340C1270 337 1274 336 1280 335 1286 334 1295 334 1300 335 1305 336 1309 337 1312 340 1315 343 1318 347 1319 350 1319 353 1320 355 1317 360 1314 365 1304 375 1301 380 1299 385 1299 387 1300 390 1302 393 1300 393 1309 400 1317 407 1344 423 1353 430 1361 437 1359 437 1360 440 1361 443 1360 447 1358 450 1357 453 1354 456 1349 460 1345 464 1338 468 1330 472 1322 476 1308 483 1300 486 1292 489 1285 490 1280 490 1275 490 1273 489 1270 488 1267 487 1263 485 1260 483 1257 480 1253 478 1250 474 1247 470 1243 466 1240 460 1237 455 1236 447 1235 440 1234 433 1236 425 1237 420 1237 415 1237 415 1240 410 1243 405 1249 395 1252 390 1254 385 1254 385 1254 380 1255 375 1253 365 1253 360 1254 355 1254 353 1257 350 1259 347 1263 343 1266 340M1010 379C1002 382 996 387 993 390 990 393 990 396 991 400 992 404 997 409 1000 412 1003 414 1007 417 1010 418 1013 419 1017 418 1020 418 1023 418 1025 418 1030 415 1035 413 1045 409 1050 406 1055 403 1057 403 1060 400 1064 397 1069 393 1070 390 1071 387 1069 383 1064 380 1059 377 1049 375 1040 375 1031 375 1018 377 1010 379M700 469C695 473 684 485 680 490 675 495 676 495 673 500 671 505 667 515 666 520 665 525 665 527 665 530 666 533 668 536 670 538 672 540 677 540 680 540 683 541 687 541 690 540 693 539 697 538 700 536 703 534 707 531 710 528 713 524 717 520 720 515 723 511 727 506 730 500 732 494 735 485 736 480 737 475 736 473 735 470 734 467 732 465 730 464 728 463 723 462 720 462 717 462 713 462 710 463 707 464 705 464 700 469M1265 510C1268 507 1267 507 1270 505 1273 504 1277 503 1280 502 1283 502 1285 501 1290 503 1295 505 1306 512 1310 515 1314 517 1313 517 1315 520 1316 523 1318 527 1319 530 1319 533 1324 527 1318 540 1312 553 1289 597 1283 610 1278 623 1284 618 1285 620 1286 622 1282 622 1290 621 1298 620 1322 614 1330 612 1338 611 1337 612 1340 613 1343 614 1347 617 1349 620 1351 623 1351 627 1351 630 1351 633 1351 637 1350 640 1349 643 1348 647 1346 650 1344 653 1341 657 1338 660 1336 663 1336 663 1330 667 1324 671 1308 680 1300 684 1292 689 1285 691 1280 692 1275 694 1273 694 1270 693 1267 692 1262 687 1260 685 1258 683 1258 682 1257 680 1257 678 1255 675 1255 670 1254 665 1254 654 1254 650 1253 646 1252 646 1250 645 1248 643 1243 643 1240 640 1237 638 1232 633 1229 630 1227 627 1227 625 1227 620 1227 615 1227 608 1227 600 1228 592 1230 580 1232 570 1234 560 1236 548 1239 540 1242 532 1246 526 1250 521 1254 516 1261 513 1265 510M528 700C528 698 531 694 531 690 532 686 532 682 530 679 528 676 523 674 520 674 517 673 515 673 510 675 505 677 496 682 490 686 484 690 478 698 476 700M1107 700C1106 698 1108 697 1099 690 1089 683 1059 667 1049 660 1038 653 1040 653 1037 650 1034 647 1033 643 1033 640 1033 637 1028 643 1036 630 1043 617 1069 574 1078 560 1087 546 1086 548 1090 544 1094 539 1095 538 1100 534 1105 531 1115 525 1120 523 1125 521 1127 521 1130 521 1133 521 1137 522 1140 524 1143 525 1145 527 1147 530 1149 533 1148 525 1152 540 1157 555 1169 603 1173 620 1177 637 1176 633 1176 640 1177 647 1175 655 1174 660 1173 665 1172 667 1170 670 1168 673 1167 675 1162 680 1157 685 1144 697 1141 700",
  "M1500 127C1497 126 1487 122 1480 120 1473 119 1469 118 1460 120 1451 121 1438 125 1423 130 1409 135 1388 143 1374 150 1360 157 1349 163 1339 170 1329 177 1321 183 1313 190 1306 197 1302 202 1294 210 1287 218 1276 237 1270 241 1264 245 1263 237 1260 233 1257 230 1261 231 1254 220 1248 209 1228 180 1221 170 1213 160 1213 162 1210 160 1207 158 1203 157 1200 158 1197 160 1194 160 1190 167 1186 174 1178 190 1174 200 1169 210 1167 216 1163 230 1159 244 1154 271 1150 283 1146 294 1144 293 1140 298 1136 303 1129 306 1126 310 1124 314 1123 318 1124 320 1125 322 1127 321 1130 323 1133 324 1137 328 1140 331 1143 334 1145 337 1147 340 1148 343 1150 347 1150 350 1151 353 1150 356 1148 360 1146 364 1143 368 1140 371 1137 374 1133 377 1130 378 1127 380 1125 381 1120 379 1115 378 1108 375 1100 371 1092 366 1078 358 1070 354 1062 351 1055 351 1050 351 1045 350 1045 350 1040 352 1035 353 1031 353 1020 358 1009 363 982 375 972 380 962 385 963 387 960 390 958 393 957 395 957 400 956 405 958 415 957 420 956 425 954 427 951 430 949 433 944 437 940 439 936 441 937 442 930 443 923 445 907 446 900 447 893 449 895 447 890 451 885 454 877 460 870 466 863 473 851 484 846 490 840 496 840 497 838 500 836 503 835 503 835 510 835 517 838 527 836 540 835 553 828 575 826 590 824 605 824 622 824 630 823 638 823 637 822 640 821 643 820 647 816 650 812 653 804 658 800 660 796 662 795 661 790 662 785 663 777 665 770 665 763 665 755 664 750 663 745 662 743 661 740 659 737 657 735 655 730 651 725 646 715 632 710 629 705 627 706 627 700 634 694 641 686 659 677 670 667 681 649 695 643 700M1000 199C996 201 990 202 979 210 967 218 945 239 930 250 915 261 898 272 890 278 882 284 884 283 880 287 876 291 873 294 868 300 864 306 860 310 855 320 849 330 843 350 836 360 830 370 819 375 817 380 814 385 809 392 820 388 831 383 864 364 880 353 896 341 904 332 915 320 925 308 930 297 943 280 956 263 985 232 995 220 1004 208 1000 213 1001 210 1002 207 1002 202 1002 200 1002 198 1004 197 1000 199M700 283C697 284 692 296 690 300 688 304 688 306 688 310 688 314 688 318 690 321 692 325 697 330 700 331 703 331 708 325 710 322 712 319 713 315 713 310 713 305 712 298 710 294 708 289 703 282 700 283M1060 319C1056 320 1058 318 1058 320 1058 322 1058 329 1060 330 1062 332 1067 331 1070 330 1073 329 1076 327 1080 325 1084 324 1092 321 1092 320 1092 319 1085 318 1080 318 1075 317 1064 319 1060 319M1106 400C1111 398 1116 394 1120 394 1124 394 1128 397 1130 400 1132 403 1134 407 1135 410 1136 413 1137 416 1136 420 1135 424 1133 431 1130 434 1127 438 1123 441 1120 443 1117 445 1115 445 1110 446 1105 447 1095 449 1090 448 1085 448 1083 446 1080 445 1077 444 1075 442 1073 440 1072 438 1070 433 1071 430 1071 427 1073 424 1076 420 1079 416 1085 412 1090 409 1095 405 1101 402 1106 400M1258 410C1261 408 1266 405 1270 405 1274 404 1275 404 1280 407 1285 409 1296 416 1301 420 1306 424 1308 427 1310 430 1312 433 1314 437 1314 440 1315 443 1315 447 1313 450 1311 453 1307 457 1303 460 1299 463 1294 464 1290 466 1286 467 1283 467 1280 467 1277 467 1274 468 1270 466 1266 465 1261 463 1258 460 1254 457 1252 455 1250 450 1248 445 1247 435 1247 430 1247 425 1248 422 1250 418 1252 415 1254 412 1258 410M710 456C705 457 706 456 700 462 694 467 681 482 674 490 668 498 666 503 663 510 660 517 658 525 656 530 655 535 654 537 654 540 655 543 654 548 660 549 666 551 683 549 690 549 697 548 697 548 700 546 703 544 704 545 710 537 716 529 731 510 736 500 741 490 741 487 743 480 744 473 744 464 743 460 743 456 742 457 740 456 738 455 735 454 730 454 725 454 715 455 710 456M1260 530C1263 527 1267 526 1270 525 1273 524 1277 524 1280 524 1283 524 1287 524 1290 525 1293 526 1297 528 1299 530 1301 532 1303 537 1303 540 1303 543 1302 547 1302 550 1301 553 1303 551 1297 560 1292 569 1276 595 1270 605 1264 614 1263 613 1260 616 1257 619 1253 621 1250 621 1247 622 1242 620 1240 618 1238 616 1238 615 1237 610 1237 605 1237 598 1238 590 1239 582 1241 568 1243 560 1245 552 1247 546 1250 541 1253 536 1256 533 1260 530M1114 560C1115 558 1117 555 1120 555 1123 554 1128 554 1130 555 1132 556 1132 558 1133 560 1135 562 1136 561 1140 570 1144 579 1155 601 1160 612 1165 624 1167 634 1168 640 1169 646 1169 647 1168 650 1168 653 1168 656 1166 660 1165 664 1163 668 1160 672 1157 675 1153 678 1150 681 1147 683 1143 684 1140 685 1137 686 1135 687 1130 687 1125 686 1117 684 1110 681 1103 679 1095 674 1090 670 1085 666 1082 663 1080 660 1077 657 1075 653 1074 650 1073 647 1073 643 1074 640 1074 637 1070 643 1077 630 1083 617 1104 576 1110 564 1116 553 1112 562 1114 560M1287 640C1293 637 1304 633 1310 631 1316 630 1317 629 1320 631 1323 632 1328 637 1329 640 1330 643 1329 647 1327 650 1326 653 1324 657 1321 660 1317 663 1313 667 1308 670 1302 673 1295 676 1290 677 1285 678 1283 679 1280 678 1277 678 1272 675 1270 673 1268 672 1268 673 1268 670 1268 667 1269 660 1270 656 1271 653 1271 653 1274 650 1277 647 1281 643 1287 640M536 700C536 698 539 693 539 690 540 687 540 683 540 680 540 677 540 673 538 670 536 667 535 665 530 665 525 665 517 666 510 669 503 672 497 675 490 681 483 686 473 697 470 700",
  "M1500 114C1498 113 1492 111 1487 110 1482 109 1478 108 1470 110 1462 111 1452 113 1440 117 1428 120 1413 124 1398 130 1383 136 1367 141 1349 150 1331 159 1303 178 1290 186 1277 193 1275 192 1270 194 1265 195 1263 194 1260 193 1257 192 1258 195 1250 188 1242 181 1218 157 1210 150 1202 144 1203 148 1200 149 1197 150 1193 153 1190 157 1187 161 1185 165 1180 173 1175 182 1169 195 1163 210 1156 225 1145 254 1140 266 1135 277 1133 276 1130 279 1127 282 1123 283 1120 285 1117 286 1122 286 1110 288 1098 290 1065 294 1050 297 1035 300 1028 304 1020 308 1012 311 1007 315 1004 320 1001 325 1001 335 999 340 997 345 996 347 993 350 989 353 990 353 979 360 968 367 935 384 925 390 915 396 922 395 920 397 918 398 915 398 914 400 913 402 915 408 914 410 913 412 914 412 910 415 906 418 897 421 890 429 883 436 876 448 865 460 854 472 830 492 823 500 815 508 820 505 819 510 819 515 821 523 820 530 820 537 823 535 817 550 812 565 796 608 790 623 784 637 783 634 780 637 777 641 773 642 770 643 767 644 764 645 760 644 756 644 749 641 746 640 743 639 743 639 740 636 737 633 735 631 730 623 725 616 715 596 710 591 705 587 704 588 700 596 696 604 690 629 686 640 682 651 679 655 676 660 674 665 674 664 670 668 666 672 658 679 650 684 642 690 628 697 624 700M1020 179C1016 180 1007 183 1000 187 993 190 992 191 980 200 968 208 945 229 930 240 915 251 898 261 890 267 882 274 886 270 880 277 874 284 862 298 854 310 846 322 842 337 832 350 822 363 801 382 794 390 786 398 789 397 787 400 786 403 784 408 785 410 785 412 787 413 790 413 793 413 790 415 800 410 810 405 840 389 850 385 860 380 855 382 860 381 865 380 875 381 880 378 885 374 886 365 889 360 891 355 888 358 896 350 903 342 924 322 934 310 944 298 945 292 954 280 963 268 981 251 990 240 999 229 1004 223 1010 215 1016 207 1021 196 1023 190 1025 184 1023 182 1022 180 1021 178 1024 178 1020 179M700 188C697 189 692 196 690 199 688 203 687 207 686 210 686 213 685 210 685 220 685 230 687 255 686 270 684 285 677 302 676 310 674 318 673 312 676 320 679 328 691 350 693 360 696 370 689 375 690 380 690 385 695 388 697 390 699 392 699 392 700 392 701 392 701 392 702 390 703 388 706 385 706 380 706 375 704 365 704 360 704 355 704 357 707 350 710 343 719 327 722 320 725 313 726 330 724 310 722 290 714 219 711 200 709 181 711 196 710 195 709 193 707 191 706 190 704 189 703 186 700 188M500 378C497 380 492 386 492 390 492 394 498 398 499 400 500 402 498 402 501 400 503 398 510 393 512 390 514 387 514 382 513 380 513 378 512 377 510 377 508 376 503 376 500 378M710 447C702 449 703 450 700 453 697 455 696 455 690 463 684 471 671 482 661 500 651 518 633 559 629 570 625 581 634 571 640 569 646 567 659 562 666 560 672 558 674 558 680 559 686 560 695 568 700 567 705 566 706 560 710 554 714 548 717 539 723 530 728 521 739 507 743 500 748 493 745 498 748 490 750 482 757 458 757 450 758 442 758 442 750 442 742 441 718 446 710 447M500 477C497 477 493 478 490 481 487 483 483 487 481 490 479 493 477 497 477 500 477 503 478 507 480 510 483 513 487 518 490 520 493 522 497 523 500 522 503 522 507 520 510 518 513 516 516 513 518 510 521 507 524 504 524 500 524 496 522 491 520 488 518 484 513 481 510 479 507 477 503 476 500 477M1266 560C1267 558 1269 556 1270 556 1271 556 1273 558 1273 560 1273 562 1273 567 1271 570 1269 573 1264 578 1262 580 1260 582 1260 582 1260 582 1260 582 1259 582 1259 580 1259 578 1258 573 1259 570 1260 567 1264 562 1266 560M1128 620C1131 620 1136 619 1140 621 1144 622 1148 626 1150 629 1152 633 1154 637 1155 640 1156 643 1156 647 1156 650 1156 653 1155 657 1154 660 1153 663 1152 663 1150 665 1148 667 1143 670 1140 671 1137 673 1133 672 1130 672 1127 672 1124 671 1120 669 1116 667 1111 663 1108 660 1106 657 1105 653 1105 650 1105 647 1105 643 1107 640 1108 637 1111 633 1113 630 1115 627 1118 625 1120 624 1122 622 1124 620 1128 620M546 700C546 698 548 697 549 690 550 683 551 667 551 660 551 653 552 651 550 650 548 649 545 650 540 651 535 653 527 656 520 658 513 661 505 665 500 668 495 671 496 669 490 675 484 680 467 696 462 700",
  "M1470 100C1453 105 1392 121 1370 128 1348 134 1353 134 1339 140 1326 146 1302 160 1290 165 1278 170 1275 170 1270 172 1265 173 1263 172 1260 172 1257 172 1253 171 1250 170 1247 168 1247 169 1240 164 1233 159 1217 144 1210 140 1203 135 1204 137 1200 139 1196 141 1196 138 1187 150 1179 162 1160 198 1150 213 1140 228 1135 234 1130 240 1125 247 1125 247 1120 250 1115 253 1112 257 1100 261 1088 265 1070 270 1050 276 1030 283 993 296 980 301 967 305 972 302 970 302 968 302 969 302 968 300 967 298 966 293 966 290 967 287 963 290 971 280 978 270 1002 243 1012 230 1022 217 1025 210 1030 202 1035 194 1038 185 1040 180 1042 175 1042 173 1042 170 1042 167 1042 166 1040 165 1038 164 1033 163 1030 164 1027 164 1028 162 1020 167 1012 171 997 179 981 190 964 201 935 225 920 234 905 244 897 243 890 247 883 251 885 251 880 258 875 266 866 281 860 290 854 299 850 302 845 310 839 318 834 332 829 340 824 348 821 352 813 360 805 368 790 380 781 390 772 400 766 411 760 417 754 424 748 427 743 430 738 433 734 433 730 434 726 434 723 433 720 433 717 432 715 432 712 430 709 428 704 422 704 420 704 418 707 422 710 417 713 412 719 401 721 390 723 379 719 362 721 350 724 338 732 327 734 320 737 313 737 313 737 310 737 307 738 313 737 300 735 287 732 250 729 230 726 210 723 191 720 181 717 171 713 171 710 169 707 168 703 169 700 171 697 173 694 175 690 180 686 185 681 193 678 200 674 207 671 213 669 220 668 227 667 232 668 240 668 248 671 263 671 270 671 277 671 273 669 280 667 287 660 303 659 310 657 317 657 313 659 320 662 327 670 343 673 350 675 357 674 355 673 360 673 365 671 375 671 380 671 385 670 385 673 390 676 395 686 407 690 412 694 417 697 417 699 420 700 423 699 427 700 428 701 430 702 430 702 430 702 430 701 429 700 430 699 432 699 435 696 440 693 445 691 450 684 460 676 470 659 488 651 500 644 512 642 523 638 530 635 537 638 534 630 544 622 555 603 578 590 592 577 606 560 622 551 630 542 638 546 635 537 640 529 645 514 650 500 660 486 670 460 693 452 700M936 330C941 327 946 324 950 324 954 324 958 327 960 330 962 333 963 337 962 340 962 343 961 347 957 350 954 353 947 358 943 360 938 362 934 363 930 364 926 365 923 365 920 364 917 363 914 362 913 360 912 358 912 353 913 350 915 347 916 344 920 341 924 337 931 333 936 330M500 359C495 364 486 375 482 380 478 385 478 387 477 390 476 393 475 396 476 400 476 404 478 411 480 415 482 420 487 424 490 426 493 429 497 430 500 428 503 427 503 426 509 420 515 414 530 397 535 390 540 383 538 383 538 380 538 377 537 374 536 370 535 366 533 360 530 357 527 355 523 353 520 352 517 352 513 352 510 353 507 354 505 355 500 359M844 400C848 399 847 399 850 399 853 399 857 399 860 401 863 403 867 407 868 410 870 413 871 415 871 420 870 425 868 433 865 440 862 447 856 455 852 460 848 465 848 465 841 470 834 475 818 485 811 490 805 495 802 497 800 500 797 503 796 505 796 510 796 515 799 523 798 530 798 537 797 543 794 550 791 557 784 568 780 574 776 580 773 583 770 586 767 589 763 592 760 594 757 596 753 597 750 596 747 596 743 595 740 592 737 589 732 584 730 579 728 573 725 566 725 560 725 554 726 547 728 540 731 533 735 527 740 520 745 514 752 510 757 500 761 490 763 470 767 460 770 450 776 445 780 440 784 435 785 434 790 430 795 426 803 420 810 416 817 411 824 408 830 405 836 402 841 401 844 400M500 449C497 449 497 449 490 456 483 463 464 483 457 490 451 497 452 497 452 500 452 503 451 502 457 510 464 518 483 539 490 546 497 552 497 548 500 547 503 546 501 548 510 540 518 532 544 508 551 500 557 492 557 498 550 490 543 482 518 461 510 454 502 447 503 449 500 449M400 479C397 479 394 479 390 481 386 483 379 487 375 490 371 493 368 497 366 500 364 503 363 507 363 510 363 513 365 518 366 520 368 522 368 522 370 523 372 525 377 527 380 527 383 527 385 528 390 525 395 523 407 514 412 510 417 506 420 503 421 500 422 497 422 493 420 490 418 487 413 484 410 482 407 480 403 479 400 479M646 580C653 576 656 575 660 573 664 572 666 571 670 572 674 573 679 575 682 580 684 585 684 593 684 600 684 607 683 613 682 620 680 627 679 633 676 640 674 647 669 655 666 660 663 665 660 667 656 670 652 673 648 676 640 680 632 683 620 688 610 691 600 695 587 699 580 700 573 701 573 701 570 698 567 695 563 685 561 680 560 675 561 673 561 670 562 667 562 665 564 660 567 655 572 647 577 640 582 633 589 627 596 620 603 613 612 605 620 599 628 592 639 584 646 580M345 700C343 698 338 692 335 690 333 688 333 689 330 688 327 687 323 685 320 685 317 684 314 684 310 685 306 686 301 688 297 690 293 692 287 698 285 700",
  "M1439 100C1431 102 1403 108 1390 112 1377 115 1380 113 1363 120 1347 127 1306 146 1290 152 1274 159 1277 158 1270 159 1263 159 1255 159 1250 158 1245 157 1247 158 1240 154 1233 149 1217 136 1210 132 1203 128 1204 130 1200 131 1196 132 1197 129 1189 140 1180 151 1158 186 1150 198 1142 209 1145 205 1140 209 1135 214 1128 221 1120 226 1112 232 1102 236 1090 240 1078 244 1060 249 1050 252 1040 255 1035 256 1030 256 1025 256 1016 264 1020 250 1024 236 1047 185 1052 170 1058 155 1054 163 1054 160 1053 157 1052 154 1050 152 1048 151 1045 151 1040 152 1035 153 1029 155 1020 160 1011 164 998 172 985 180 972 188 951 203 940 210 929 217 925 218 920 219 915 221 913 220 910 218 907 217 906 216 903 210 899 204 894 190 890 185 886 180 883 179 880 180 877 181 873 185 870 188 867 192 866 195 864 200 863 205 862 212 862 220 862 228 865 242 865 250 865 258 863 265 861 270 860 275 861 273 856 280 852 287 840 300 834 310 828 320 824 333 820 340 817 347 822 342 814 350 805 358 781 380 770 390 759 400 755 407 750 412 745 417 743 418 740 418 737 419 732 417 730 416 728 414 728 414 728 410 729 406 732 398 732 390 733 382 730 367 729 360 729 353 730 353 731 350 731 347 732 345 734 340 737 335 744 325 747 320 749 315 750 322 750 310 750 298 748 263 747 250 746 237 747 242 744 230 741 218 733 190 730 180 726 170 727 173 725 170 724 167 723 165 720 163 717 162 713 159 710 159 707 158 703 159 700 161 697 163 694 165 690 170 686 175 682 180 676 190 669 200 657 220 652 230 646 240 644 245 643 250 641 255 642 257 642 260 643 263 647 267 648 270 649 273 649 276 648 280 647 284 643 289 640 291 637 293 633 294 630 293 627 292 623 287 620 285 617 283 615 282 610 282 605 283 602 284 590 289 578 293 550 307 540 311 530 316 535 314 530 315 525 315 515 314 510 315 505 316 504 316 502 320 500 324 499 335 498 340 496 345 497 343 493 350 489 357 477 373 472 380 468 387 469 385 467 390 466 395 464 402 465 410 465 418 470 433 471 440 472 447 471 447 471 450 470 453 467 457 465 460 464 463 463 464 460 466 457 468 453 471 450 472 447 473 447 474 440 473 433 472 418 468 410 468 402 467 395 470 390 471 385 472 385 473 380 476 375 479 367 486 362 490 357 494 355 497 352 500 349 503 347 507 345 510 344 513 344 517 344 520 344 523 344 527 345 530 346 533 348 534 350 536 352 537 352 538 357 540 362 542 375 546 380 547 385 548 383 550 390 546 397 542 413 528 420 524 427 520 427 521 430 521 433 521 437 521 440 522 443 523 447 525 450 527 453 530 455 530 460 536 465 542 475 558 480 564 485 571 487 573 490 574 493 576 497 577 500 575 503 573 506 570 510 565 514 559 522 546 527 540 531 534 528 537 537 530 546 523 574 507 582 500 589 493 584 493 582 490 580 487 578 485 571 480 564 475 548 465 542 460 535 455 535 453 532 450 530 447 529 443 528 440 527 437 527 433 527 430 528 427 528 426 530 423 532 419 533 415 540 410 547 406 563 397 570 394 577 391 582 392 584 390 586 388 581 382 579 380 577 378 572 378 570 376 568 374 566 373 564 370 563 367 560 363 559 360 559 357 560 353 562 350 565 347 569 343 574 340 578 337 584 334 590 332 596 329 605 326 610 324 615 323 617 323 620 323 623 323 627 323 630 324 633 326 637 328 640 330 643 333 648 337 650 340 653 343 654 347 655 350 655 353 655 357 654 360 654 363 652 366 650 369 648 372 641 376 641 380 641 384 645 387 648 390 651 393 656 394 660 397 664 400 666 402 670 406 674 410 679 416 681 420 683 424 684 427 684 430 685 433 685 435 684 440 682 445 679 453 675 460 671 467 666 473 660 479 654 486 644 492 639 500 634 508 633 522 629 530 625 538 626 538 616 550 606 562 583 588 570 601 557 614 552 620 540 628 528 636 512 642 500 651 488 659 480 669 470 677 460 685 444 696 438 700M817 420C823 417 835 412 840 411 845 410 847 411 850 413 853 414 855 417 856 420 857 423 857 426 856 430 855 434 853 441 850 446 847 450 844 454 840 458 836 462 830 467 825 470 820 473 816 476 810 478 804 481 795 484 790 485 785 487 782 486 780 485 778 484 777 483 776 480 775 477 774 473 774 470 774 467 774 465 777 460 780 455 786 447 790 442 794 437 798 434 803 430 807 426 811 423 817 420M749 530C752 527 757 524 760 523 763 522 768 524 770 525 772 526 772 528 773 530 773 532 773 537 773 540 772 543 772 543 770 546 768 549 763 555 760 557 757 559 753 561 750 559 747 558 744 553 743 550 742 547 743 543 744 540 745 537 746 533 749 530M646 590C651 587 656 585 660 585 664 585 669 586 671 590 673 594 675 602 674 610 673 618 670 633 668 640 666 647 663 650 660 655 657 659 655 661 650 665 645 668 637 673 630 676 623 678 617 680 610 682 603 683 595 684 590 684 585 684 582 683 580 682 578 681 578 682 577 680 576 678 573 673 572 670 572 667 573 663 575 660 576 657 576 655 580 650 584 645 592 635 600 627 608 619 622 607 630 601 638 595 641 593 646 590M411 700C410 698 408 693 404 690 401 687 394 682 390 680 386 678 387 678 380 678 373 678 358 681 350 681 342 680 335 676 330 674 325 673 323 672 320 672 317 672 317 670 310 673 303 675 294 681 280 685 266 690 235 698 226 700",
  "M1404 100C1397 102 1379 106 1360 113 1341 120 1305 137 1290 143 1275 149 1277 148 1270 149 1263 150 1255 149 1250 149 1245 148 1247 149 1240 145 1233 141 1217 129 1210 125 1203 122 1203 123 1200 124 1197 125 1197 123 1190 131 1183 140 1168 163 1160 174 1152 185 1145 191 1140 197 1135 202 1135 201 1130 205 1125 208 1118 212 1110 216 1102 219 1088 222 1080 224 1072 225 1064 224 1060 224 1056 223 1056 222 1054 220 1053 218 1049 220 1051 210 1052 200 1061 170 1063 160 1065 150 1064 153 1063 150 1063 147 1062 146 1060 144 1058 143 1055 142 1050 143 1045 144 1047 141 1030 150 1013 158 967 185 950 194 933 202 935 200 930 201 925 202 925 203 920 198 915 193 906 176 901 170 896 164 895 162 891 160 888 158 884 157 880 158 876 158 873 161 870 163 867 165 870 162 862 170 855 178 832 202 825 210 818 218 820 217 820 220 820 223 822 228 824 230 825 232 827 232 830 234 833 236 838 242 840 244 842 247 842 247 843 250 844 253 846 257 847 260 847 263 847 267 846 270 846 273 847 273 843 280 839 287 825 303 820 310 816 317 817 315 816 320 814 325 813 335 811 340 809 345 810 345 805 350 799 355 787 366 780 372 773 378 765 382 760 384 755 386 752 386 750 385 748 385 748 383 746 380 745 377 741 371 740 366 739 361 738 356 740 350 742 344 746 338 750 333 754 328 760 324 763 320 766 316 769 313 770 310 771 307 772 305 771 300 771 295 769 285 768 280 768 275 767 277 769 270 771 263 779 247 781 240 782 233 783 234 779 230 776 226 765 219 760 214 755 209 754 210 750 202 746 195 739 177 735 170 732 163 731 163 729 160 726 157 723 155 720 154 717 152 713 151 710 151 707 151 703 152 700 153 697 155 702 148 692 160 682 172 652 213 640 228 628 242 627 242 620 249 613 255 607 261 600 266 593 272 588 275 580 280 572 285 558 292 550 295 542 298 537 299 530 299 523 299 515 295 510 295 505 294 503 294 500 295 497 297 493 300 490 305 487 309 486 314 485 320 484 326 485 335 485 340 485 345 487 342 483 350 478 358 463 378 458 390 453 402 455 412 453 420 451 428 448 436 446 440 444 444 443 445 440 447 437 449 438 450 430 452 422 455 403 456 390 462 377 468 362 482 350 489 338 495 326 496 321 500 315 504 317 505 317 510 316 515 318 525 318 530 317 535 318 533 315 540 313 547 307 562 304 570 302 578 299 585 300 590 301 595 307 600 310 601 313 602 315 602 320 597 325 593 335 578 340 573 345 568 347 567 350 566 353 564 357 564 360 565 363 567 367 569 370 574 373 579 377 593 380 598 383 602 387 605 390 603 393 601 397 593 400 586 403 579 407 566 411 560 414 554 417 551 420 548 423 546 427 545 430 545 433 544 437 545 440 547 443 549 442 546 450 555 458 564 482 594 490 603 498 611 497 607 500 606 503 605 505 603 510 594 515 586 524 565 530 556 536 547 539 544 543 540 548 536 553 533 557 530 561 527 563 526 570 524 577 521 593 515 600 514 607 512 607 513 610 514 613 515 615 517 617 520 618 523 619 525 617 530 615 535 612 542 606 550 600 558 588 572 580 580 572 589 567 595 560 601 553 607 545 614 540 618 535 622 537 621 530 624 523 627 508 628 500 634 492 641 485 654 480 660 475 666 475 666 470 670 465 674 455 680 450 683 445 686 443 686 440 687 437 688 433 689 430 689 427 689 423 688 420 687 417 685 415 684 410 681 405 677 395 667 390 663 385 660 385 660 380 661 375 661 365 666 360 667 355 668 357 669 350 667 343 666 327 658 320 657 313 655 315 656 310 658 305 661 297 667 290 670 283 673 277 676 270 677 263 679 258 679 250 680 242 681 227 680 220 681 213 681 214 682 210 683 206 685 199 687 195 690 190 693 186 698 184 700M500 189C497 191 493 195 490 198 487 202 484 205 481 210 478 215 472 225 470 230 468 235 468 238 468 240 469 242 468 241 470 242 472 243 477 246 480 246 483 247 487 247 490 245 493 244 497 242 500 238 503 235 508 227 510 222 512 217 513 214 515 210 516 206 517 203 517 200 517 197 517 192 516 190 515 188 513 187 510 187 507 187 503 188 500 189M390 295C386 298 377 306 373 310 369 314 368 317 366 320 365 323 363 327 363 330 364 333 366 338 367 340 368 342 368 341 370 341 372 341 377 341 380 339 383 338 386 337 390 334 394 330 401 324 404 320 408 316 409 313 411 310 412 307 414 303 414 300 414 297 412 292 410 291 408 289 403 290 400 290 397 291 394 292 390 295M330 367C327 367 323 368 320 370 317 372 313 375 310 378 307 381 303 386 302 390 301 394 300 398 302 400 303 402 307 403 310 403 313 402 317 400 320 398 323 396 327 393 330 390 332 387 335 383 336 380 337 377 337 372 336 370 335 368 333 367 330 367M611 410C620 408 623 407 630 407 637 407 645 408 650 409 655 410 657 411 660 413 663 415 665 417 667 420 670 423 672 427 673 430 674 433 674 437 674 440 674 443 673 447 672 450 670 453 668 457 666 460 665 463 663 466 660 468 657 471 655 474 650 477 645 480 635 484 630 486 625 488 623 487 620 486 617 486 615 486 610 483 605 480 597 476 590 470 583 465 572 455 567 450 562 445 562 443 561 440 560 437 559 433 562 430 564 427 568 423 576 420 584 417 602 412 611 410M818 430C823 427 826 426 830 426 834 426 839 428 841 430 842 432 841 437 839 440 838 443 836 447 833 450 830 453 827 457 821 460 816 463 805 468 800 468 795 468 790 464 790 460 790 456 795 450 800 445 805 440 813 433 818 430M648 600C653 598 657 599 660 601 663 602 663 605 663 610 664 615 663 625 662 630 661 635 660 637 659 640 657 643 655 647 653 650 650 653 648 657 643 660 638 663 629 668 623 670 618 672 614 672 610 673 606 674 604 674 600 674 596 673 590 672 587 670 585 668 585 663 585 660 586 657 587 654 590 650 592 646 595 643 600 637 605 632 615 623 620 618 625 614 625 613 630 610 635 607 643 602 648 600",
  "M1374 100C1369 102 1360 104 1346 110 1332 116 1304 129 1290 134 1276 140 1268 141 1260 141 1252 142 1248 141 1240 138 1232 134 1217 122 1210 119 1203 115 1203 117 1200 118 1197 119 1197 117 1190 125 1183 133 1168 155 1160 165 1152 176 1147 180 1140 186 1133 191 1127 195 1120 198 1113 201 1105 203 1100 205 1095 206 1093 206 1090 206 1087 206 1083 206 1080 205 1077 204 1072 203 1069 200 1067 197 1067 193 1066 190 1066 187 1065 187 1066 180 1067 173 1071 157 1072 150 1073 143 1072 142 1071 140 1071 138 1072 139 1070 138 1068 137 1065 134 1060 135 1055 135 1057 133 1040 140 1023 148 977 172 960 179 943 186 945 184 940 184 935 184 935 186 928 180 921 174 906 156 900 150 894 144 893 145 890 144 887 142 883 142 880 143 877 144 878 142 870 148 862 153 842 170 830 176 818 183 808 186 800 188 792 191 785 191 780 192 775 192 773 192 770 191 767 190 763 189 760 187 757 184 753 181 750 176 747 172 743 164 740 160 737 156 733 153 730 150 727 148 723 147 720 146 717 145 713 144 710 144 707 144 703 144 700 146 697 148 698 144 690 154 682 163 665 188 650 204 635 220 613 239 600 251 587 262 577 268 570 273 563 278 562 278 557 280 552 282 544 284 540 285 536 285 533 285 530 284 527 283 524 282 520 280 517 278 512 273 510 270 508 267 504 273 508 260 511 247 525 203 529 190 532 177 528 182 527 180 525 178 523 177 520 176 517 176 513 176 510 177 507 177 505 177 500 181 495 185 491 187 481 200 471 213 448 248 440 259 432 271 437 265 430 268 423 272 408 276 400 280 392 285 386 289 380 294 374 299 371 301 364 310 357 319 349 337 340 347 331 356 317 363 310 368 303 374 302 376 299 380 296 384 294 387 292 390 291 393 289 396 289 400 288 404 288 409 290 412 292 415 297 416 300 416 303 416 307 415 310 414 313 412 315 412 320 408 325 404 335 397 342 390 348 383 352 375 360 367 368 359 381 353 390 345 399 337 409 326 414 320 420 314 418 318 422 310 426 302 435 281 440 274 445 267 445 269 450 267 455 265 465 264 470 264 475 263 477 265 480 266 483 267 485 268 486 270 487 272 489 273 487 280 485 287 476 303 474 310 472 317 473 315 473 320 473 325 475 335 475 340 475 345 474 347 473 350 472 353 473 353 469 360 464 367 452 380 447 390 443 400 442 413 440 420 438 427 438 426 434 430 431 434 427 438 420 442 413 445 402 445 390 452 378 458 358 474 350 479 342 484 345 481 340 482 335 483 325 483 320 484 315 485 313 486 310 488 307 491 302 496 300 500 298 504 299 505 299 510 300 515 303 525 304 530 304 535 306 530 303 540 300 550 289 578 285 590 282 602 282 605 282 610 282 615 285 617 287 620 289 623 293 627 295 630 296 633 297 637 297 640 296 643 295 647 293 650 290 653 285 658 282 660 278 662 279 663 270 664 261 665 240 665 230 667 220 668 218 670 210 674 202 678 188 686 181 690 175 694 173 698 171 700M779 330C784 328 787 328 790 330 793 331 796 337 797 340 797 343 795 346 792 350 790 354 784 358 780 361 776 364 773 365 770 366 767 366 763 367 760 366 757 365 755 363 754 360 753 357 753 353 754 350 755 347 756 343 760 340 764 337 774 332 779 330M620 430C625 428 635 426 640 425 645 425 648 427 650 427 652 428 652 428 654 430 655 432 659 437 660 440 661 443 660 446 658 450 657 454 653 459 650 461 647 464 643 465 640 466 637 467 634 468 630 467 626 466 619 463 615 460 612 457 610 453 609 450 608 447 608 443 609 440 611 437 615 432 620 430M570 540C575 537 577 538 580 537 583 537 588 537 590 537 592 538 593 538 593 540 593 542 595 544 591 550 587 556 577 568 570 576 563 583 555 590 550 594 545 599 543 600 540 601 537 602 535 602 534 600 532 598 531 593 531 590 532 587 533 584 535 580 536 576 537 572 540 568 543 564 545 560 550 555 555 550 565 543 570 540M431 590C434 588 437 588 440 588 443 588 447 589 450 591 453 593 456 595 460 598 464 601 468 605 472 610 475 615 478 622 480 625 482 628 481 628 482 630 482 632 482 637 481 640 480 643 479 647 477 650 475 653 473 657 470 660 467 663 464 667 459 670 454 673 445 676 440 678 435 679 434 679 430 678 426 676 418 673 414 670 411 667 408 663 406 660 405 657 403 655 403 650 403 645 403 638 406 630 408 622 416 607 420 600 424 593 427 592 431 590M343 620C344 617 348 611 350 612 352 614 354 626 354 630 354 634 352 639 350 639 348 639 343 633 342 630 340 627 341 623 343 620M636 620C640 618 638 618 640 618 642 618 644 618 646 620 647 622 649 627 649 630 649 633 647 637 645 640 643 643 642 647 638 650 633 653 625 658 620 660 614 662 609 662 607 660 604 658 603 653 604 650 604 647 607 643 610 640 613 637 616 633 620 630 624 627 633 622 636 620",
  "M1339 100C1331 104 1303 117 1290 121 1277 126 1268 128 1260 129 1252 130 1248 130 1240 126 1232 123 1217 111 1210 108 1203 105 1203 106 1200 107 1197 108 1197 106 1190 114 1183 121 1167 144 1160 152 1153 160 1155 158 1150 162 1145 166 1137 172 1130 175 1123 179 1116 181 1110 181 1104 182 1098 181 1095 180 1091 179 1092 179 1090 178 1088 176 1086 173 1085 170 1084 167 1084 167 1084 160 1084 153 1085 136 1085 130 1084 124 1082 125 1080 123 1078 122 1073 122 1070 122 1067 123 1073 120 1060 125 1047 130 1007 147 990 153 973 159 967 159 960 160 953 161 953 160 950 159 947 158 948 160 940 156 932 151 913 135 905 130 896 125 894 124 890 123 886 122 883 123 880 123 877 124 878 123 870 128 862 132 840 146 830 152 820 157 817 157 810 159 803 160 795 162 790 162 785 163 783 163 780 163 777 162 777 164 770 160 763 156 750 145 740 141 730 136 717 133 710 132 703 131 703 132 700 133 697 135 697 134 690 141 683 148 668 167 660 176 652 185 648 188 640 195 632 202 620 210 610 217 600 223 588 230 580 235 572 239 565 242 560 243 555 244 552 244 550 243 548 243 547 242 546 240 544 238 542 233 541 230 540 227 539 230 540 220 541 210 548 180 548 170 548 160 545 162 540 160 535 159 527 160 520 162 513 163 505 166 498 170 492 174 488 178 480 187 472 196 458 215 450 224 442 234 435 240 430 245 425 250 427 249 420 253 413 257 402 261 390 270 378 279 360 299 350 307 340 316 339 313 333 320 326 327 321 338 312 350 303 362 286 378 279 390 271 402 271 412 267 420 263 428 258 435 255 440 251 445 253 443 244 450 236 457 213 473 204 480 195 487 193 489 190 492 187 496 186 497 184 500 182 503 180 507 180 510 180 513 181 518 182 520 184 522 187 523 190 523 193 523 190 525 200 522 210 520 240 510 250 507 260 505 257 506 260 506 263 507 267 509 270 512 273 515 278 520 280 524 282 529 283 536 284 540 284 544 285 543 282 550 280 557 277 568 270 581 263 595 247 619 239 630 231 641 233 640 221 650 208 660 176 682 165 690 154 698 158 698 156 700M428 330C431 328 436 325 440 326 444 326 448 329 450 331 452 333 453 337 454 340 455 343 454 347 454 350 453 353 453 354 450 357 447 360 438 367 435 370 432 373 433 372 430 373 427 374 423 375 420 374 417 374 412 372 410 369 408 367 406 363 405 360 405 357 407 352 407 350 408 348 408 349 410 346 412 344 417 338 420 335 423 333 425 332 428 330M339 410C346 405 346 405 350 403 354 402 357 401 360 401 363 402 368 404 370 406 372 407 373 408 375 410 377 412 379 417 380 420 381 423 380 427 379 430 378 433 377 436 374 440 371 444 364 452 360 455 356 459 353 460 350 462 347 463 345 464 340 464 335 464 325 462 320 462 315 462 313 462 310 464 307 465 305 467 300 469 295 472 285 479 280 480 275 481 272 480 270 478 268 476 267 473 267 470 267 467 268 463 270 459 272 455 273 452 280 448 287 444 300 441 310 434 320 428 332 415 339 410",
  "M867 100C862 103 849 112 840 116 831 120 817 123 810 124 803 125 807 125 800 124 793 124 780 121 770 120 760 119 750 121 740 119 730 118 717 112 710 110 703 109 703 110 700 111 697 112 695 112 690 117 685 122 677 132 670 139 663 145 657 152 650 156 643 161 637 164 630 167 623 169 615 171 610 172 605 172 603 172 600 171 597 170 592 168 590 166 588 164 588 165 587 160 585 155 583 141 580 136 577 131 582 129 570 131 558 132 522 142 510 145 498 147 503 146 500 148 497 149 498 146 490 154 482 161 460 185 450 194 440 204 435 207 430 210 425 213 423 213 420 214 417 214 415 215 410 213 405 212 395 206 390 205 385 204 383 206 380 208 377 211 374 215 371 220 368 225 363 236 360 241 357 247 353 253 350 255 347 258 342 256 340 255 338 254 338 254 336 250 334 246 331 238 329 230 327 222 327 207 326 200 324 193 323 191 320 190 317 189 313 191 310 193 307 195 306 195 302 200 299 205 292 215 289 220 287 225 286 225 288 230 289 235 296 245 298 250 299 255 299 257 299 260 299 263 298 267 297 270 296 273 295 277 293 280 291 283 290 285 285 290 281 295 269 305 266 310 263 315 264 315 266 320 268 325 276 335 278 340 280 345 278 347 277 350 276 353 275 356 270 361 265 366 252 375 247 380 243 385 242 385 241 390 240 395 241 403 240 410 238 417 235 423 231 430 226 437 224 440 213 450 203 460 178 482 169 490 161 498 164 497 162 500 160 503 159 503 158 510 156 517 153 533 152 540 151 547 152 547 153 550 154 553 157 555 160 556 163 557 163 556 170 556 177 555 193 552 200 551 207 551 206 550 210 552 214 553 220 557 222 560 225 563 224 567 224 570 224 573 224 575 223 580 222 585 221 592 217 600 214 608 208 622 203 630 198 638 194 643 188 650 182 657 174 663 166 670 158 677 145 685 139 690 133 695 132 698 131 700M1184 100C1180 105 1166 124 1160 130 1154 136 1155 135 1150 138 1145 141 1135 146 1130 147 1125 149 1123 148 1120 147 1117 146 1113 146 1110 140 1108 134 1108 116 1107 110 1105 104 1103 103 1100 101 1097 100 1095 100 1090 101 1085 102 1082 104 1070 107 1058 111 1033 121 1020 125 1007 129 1000 129 990 129 980 128 973 127 960 122 947 117 918 104 910 100M1293 100C1291 101 1286 104 1280 105 1274 107 1267 109 1260 110 1253 110 1246 109 1240 107 1234 106 1228 101 1226 100",
  "M590 100C581 103 550 115 540 119 530 122 537 120 530 120 523 120 507 119 500 119 493 120 497 119 490 123 483 128 468 142 460 148 452 154 445 157 440 159 435 161 433 160 430 160 427 160 423 160 420 159 417 158 415 157 410 154 405 150 395 139 390 136 385 133 387 132 380 133 373 135 360 143 350 146 340 149 328 150 320 154 312 158 313 156 300 167 287 178 262 200 243 220 223 240 196 275 183 290 170 305 170 305 166 310 163 315 162 317 161 320 160 323 159 323 159 330 159 337 161 352 161 360 162 368 159 375 160 380 160 385 160 385 164 390 167 395 176 405 180 410 183 415 184 417 185 420 186 423 187 427 186 430 186 433 185 437 183 440 182 443 185 442 177 450 170 458 147 482 140 490 132 498 135 493 134 500 133 507 135 517 131 530 128 543 117 570 114 580 111 590 112 587 113 590 114 593 116 595 120 596 124 598 134 596 140 597 146 598 151 598 154 600 158 602 160 607 162 610 163 613 163 617 163 620 163 623 163 625 161 630 159 635 155 645 152 650 149 655 147 657 144 660 140 663 140 665 133 670 125 675 105 689 100 692M677 100C674 103 665 113 660 117 655 121 653 121 650 123 647 124 643 125 640 126 637 126 633 125 630 124 627 123 627 124 624 120 622 116 617 103 615 100",
];

export function Landscape({ children }: Caption) {
  return (
    <Drawing
      label="A field of curved lines with many closed rings, connected by valleys that run from the upper left to the lower right. In two of the rings, mirror images of each other, stand a blue and an orange point"
      size={[640, 306]}
      narrow={[350, 350]}
      draw={(narrow) => {
        const scale = narrow ? 0.54 : 0.457;
        const at = (x: number, y: number): Point => [(x - 100) * scale, (700 - y) * scale];
        const [right, base] = [narrow ? 350 : 640, 600 * scale];
        return (
          <>
            {levels.map((d, i) => (
              <path
                key={i}
                className="level"
                d={d}
                style={{ stroke: `hsl(0 0% ${35 + Math.round((i * 46) / (levels.length - 1))}%)` }}
                transform={`matrix(${scale} 0 0 ${-scale} ${n(-100 * scale)} ${n(700 * scale)})`}
              />
            ))}
            <path className="axis" d={`M0 0V${n(base)}H${right}`} />
            <text className="note" x={right} y={n(base + 24)} textAnchor="end">
              {narrow ? "second note" : "second note further from the first"}
            </text>
            {[
              { x: 386, y: 316, tone: "blue", name: "major" },
              { x: 316, y: 386, tone: "orange", name: "minor" },
            ].map(({ x, y, tone, name }) => (
              <g key={tone} className={tone}>
                <circle className="cut" cx={n(at(x, y)[0])} cy={n(at(x, y)[1])} r={7} />
                <text
                  className="note strong halo"
                  x={n(at(x, y)[0] - 14)}
                  y={n(at(x, y)[1] + 8)}
                  textAnchor="end"
                >
                  {name}
                </text>
              </g>
            ))}
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** One second of 440 and 444 together. Only the outline can be drawn: the swings are too close. */
export function Together444({ children }: Caption) {
  return (
    <Drawing
      label="Three rows over the same stretch of time. In the first two, two even waves, one slightly faster than the other. Below, their sum: it swells to double height, shrinks to nothing, and swells again, in step with the moments when the two agree"
      size={[640, 268]}
      narrow={[350, 250]}
      draw={(narrow) => {
        const [left, right] = narrow ? [4, 346] : [4, 636];
        const [a, b] = narrow ? [16, 18] : [30, 33];
        const wave = (y: number, size: number, value: (t: number) => number) =>
          curve(0, 1, narrow ? 360 : 700, (t) => [left + (right - left) * t, y - size * value(t)]);
        const swing = (count: number) => (t: number) => cos(2 * PI * count * t);
        const both = (t: number) => swing(a)(t) + swing(b)(t);
        const outline = (t: number) => abs(2 * cos(PI * (b - a) * t));
        const low = narrow ? 176 : 190;
        return (
          <>
            <path className="thin" style={{ strokeWidth: 1.3 }} d={wave(26, 15, swing(a))} />
            <path className="thin" style={{ strokeWidth: 1.3 }} d={wave(76, 15, swing(b))} />
            <path className="line" style={{ strokeWidth: 1.3 }} d={wave(low, 32, both)} />
            <g className="orange">
              <path className="line" d={wave(low, 34, outline) + wave(low, -34, outline)} />
            </g>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** How rough two pure tones are, by how far apart they are, with the lower one at 440 Hz. */
export function OnlyTwo({ children }: Caption) {
  return (
    <Drawing
      label="One curve. It starts at zero, rises steeply to its highest point at 26 hertz, about one semitone, and falls slowly back to nothing. The places of the third, the fifth and the octave are marked, and nothing happens there"
      size={[640, 232]}
      narrow={[350, 232]}
      draw={(narrow) => {
        const [left, right, top, base] = [8, narrow ? 340 : 626, 24, 188];
        const x = (cents: number) => left + ((right - left) * cents) / 1250;
        const y = (cents: number) =>
          base - ((base - top) * rough(440, 440 * 2 ** (cents / 1200))) / 0.18;
        return (
          <>
            <path className="axis" d={`M${left} ${base}H${right}`} />
            {[
              { cents: 386, name: "5:4" },
              { cents: 702, name: "3:2" },
              { cents: 1200, name: "2:1" },
            ].map(({ cents, name }) => (
              <g key={name}>
                <path className="dashed" d={`M${n(x(cents))} ${top + 20}V${base}`} />
                <text className="note" x={n(x(cents))} y={base + 24} textAnchor="middle">
                  {name}
                </text>
              </g>
            ))}
            <g className="orange">
              <path className="line" d={curve(0, 1250, 160, (cents) => [x(cents), y(cents)])} />
              <circle className="cut" cx={n(x(99.4))} cy={n(y(99.4))} r={6} />
              <text className="note strong" x={n(x(99.4) + 14)} y={top + 5}>
                26 Hz apart
              </text>
            </g>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** Where the valleys are, and what the two notes are to each other there. */
const valleys: [number, string][] = [
  [315, "6:5"],
  [385, "5:4"],
  [500, "4:3"],
  [700, "3:2"],
  [885, "5:3"],
  [1200, "2:1"],
];

function Valleys({
  narrow,
  stretch,
  marks,
  tone,
  base,
  high,
}: {
  narrow: boolean;
  stretch: number;
  marks: [number, string][];
  tone: string;
  base: number;
  high: number;
}) {
  const [left, right] = [8, narrow ? 340 : 626];
  const x = (cents: number) => left + ((right - left) * cents) / 1330;
  const y = (cents: number) => base - (high * fight(cents, stretch)) / 1.02;
  return (
    <>
      <path className="axis" d={`M${left} ${base}H${right}`} />
      <path className="line" d={trace([...range(267).map((i): Point => [x(i * 5), y(i * 5)])])} />
      {marks.map(([cents, name], i) => (
        <g key={cents} className={tone}>
          <path className="thin followed" d={`M${n(x(cents))} ${n(y(cents) + 6)}V${base}`} />
          <circle className="cut" cx={n(x(cents))} cy={n(y(cents))} r={5} />
          <text
            className="note strong"
            x={n(x(cents))}
            y={base + 23 + (narrow && i === 1 && marks.length > 4 ? 17 : 0)}
            textAnchor="middle"
          >
            {name}
          </text>
        </g>
      ))}
    </>
  );
}

/** All 64 pairs of parts counted together. */
export function AllPairs({ children }: Caption) {
  return (
    <Drawing
      label="A jagged curve over an octave. It climbs to a high peak just after the start, and then has narrow valleys, at 6 to 5, 5 to 4, 4 to 3, 3 to 2, 5 to 3 and 2 to 1. The deepest are at 3 to 2 and 2 to 1"
      size={[640, 262]}
      narrow={[350, 262]}
      draw={(narrow) => (
        <Valleys narrow={narrow} stretch={2} marks={valleys} tone="blue" base={212} high={190} />
      )}
    >
      {children}
    </Drawing>
  );
}

/** The same with overtones pulled apart, so that the first is 2.1 times as fast and not twice. */
export function PulledApart({ children }: Caption) {
  return (
    <Drawing
      label="The same kind of curve for a sound with stretched overtones. All valleys have moved to the right. The last one is at 12.85 semitones, past the octave, and at the octave itself there is a hill"
      size={[640, 250]}
      narrow={[350, 250]}
      draw={(narrow) => {
        const x = (cents: number) => 8 + (((narrow ? 340 : 626) - 8) * cents) / 1330;
        return (
          <>
            <path className="dashed" d={`M${n(x(1200))} 60V200`} />
            <text className="note" x={n(x(1200) - 8)} y={74} textAnchor="end">
              octave
            </text>
            <Valleys
              narrow={narrow}
              stretch={2.1}
              marks={[
                [535, ""],
                [750, ""],
                [1285, "12.85"],
              ]}
              tone="orange"
              base={200}
              high={180}
            />
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/* ---------- What music does to your head ---------- */

/** Where a frequency shakes the strip in the ear, 0 at the soft end and 1 at the stiff end. */
const place = (hz: number) => log10(hz / 165.4 + 0.88) / 2.1;

/** Twelve parts of one low note, each at its own place. The lowest is dashed: it can be missing. */
export function OwnPlace() {
  return (
    <Drawing
      label="One long line with twelve swellings along it, each an outline that rises slowly from the right and ends steeply at the left. They stand far apart at the left and crowd together at the right. The leftmost is orange and dashed, the others are blue"
      size={[760, 280]}
      narrow={[340, 220]}
      draw={(narrow) => {
        const [left, right, middle, high] = narrow ? [2, 338, 110, 100] : [4, 756, 140, 128];
        const x = (at: number) => left + ((right - left) * (at - 0.045)) / 0.5;
        const swell = (at: number, u: number) => {
          const d = u - at;
          return d < 0 ? exp(-((d / 0.0125) ** 2)) : exp(-((d / 0.044) ** 1.25));
        };
        const parts = range(12).map((i) => ({ at: place(110 * (i + 1)), loud: (i + 1) ** -0.42 }));
        return (
          <>
            <path className="axis" d={`M${left} ${middle}H${right}`} />
            {parts.map(({ at, loud }, i) => {
              const side = (sign: number) =>
                curve(at - 0.04, min(0.545, at + 0.17), 90, (u) => [
                  x(u),
                  middle - sign * high * loud * swell(at, u),
                ]);
              return (
                <g key={i} className={i ? "blue" : "orange"}>
                  <path className={i ? "line wash" : "line broken"} d={side(1) + side(-1)} />
                </g>
              );
            })}
          </>
        );
      }}
    />
  );
}

/** Three round trips of a low A, with and without its lowest part. */
export function OneMissing({ children }: Caption) {
  const sum = (from: number) => (t: number) =>
    range(9 - from).reduce((all, i) => all + cos(2 * PI * (from + i) * t) / (from + i) ** 0.6, 0);
  return (
    <Drawing
      label="Two waves over the same time, one with the part at 110 and one without it. They look different in the calm stretches, but both have their sharp peaks at the same four moments, 9.1 milliseconds apart"
      size={[640, 250]}
      narrow={[350, 250]}
      draw={(narrow) => {
        const [left, right] = narrow ? [6, 344] : [10, 630];
        const x = (t: number) => left + ((right - left) * (t + 0.12)) / 3.24;
        const wave = (y: number, from: number) =>
          curve(-0.12, 3.12, 420, (t) => [x(t), y - 21 * sum(from)(t)]);
        return (
          <>
            {range(4).map((i) => (
              <path key={i} className="dashed" d={`M${n(x(i))} 14V214`} />
            ))}
            <path className="line" d={wave(88, 1)} />
            <g className="blue">
              <path className="line" d={wave(190, 2)} />
            </g>
            <text className="note strong halo" x={n(x(0.5))} y={62} textAnchor="middle">
              all of it
            </text>
            <text className="note strong halo blue" x={n(x(0.5))} y={161} textAnchor="middle">
              without 110
            </text>
            <text className="note" x={n(x(1.5))} y={240} textAnchor="middle">
              9.1 ms
            </text>
            <path
              className="axis"
              d={`M${n(x(1) + 4)} 235h${n((x(2) - x(1)) / 2 - 38)}M${n(x(2) - 4)} 235h${n(-(x(2) - x(1)) / 2 + 38)}`}
            />
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** Which chords were liked: a saddle, high in two opposite corners. The shape is only a sketch. */
export function TwoCorners({ children }: Caption) {
  const levels = [0.08, 0.2, 0.34, 0.5, 0.68];
  return (
    <Drawing
      label="A square field with curved lines. Across is how sure the listener was about the next chord, up is how surprising it was. The lines close in on two opposite corners: sure and surprised at the upper left, unsure and not surprised at the lower right"
      size={[640, 288]}
      narrow={[350, 288]}
      draw={(narrow) => {
        const [left, right, top, base] = narrow ? [4, 346, 24, 240] : [120, 520, 24, 240];
        const [cx, cy] = [(left + right) / 2, (top + base) / 2];
        const [w, h] = [(right - left) / 2, (base - top) / 2];
        const line = (level: number, side: number) =>
          curve(level, 1, 40, (u) => [cx - side * w * u, cy - side * h * (level / u)]);
        return (
          <>
            <path className="axis" d={`M${left} ${top}V${base}H${right}`} />
            {[-1, 1].map((side) =>
              levels.map((level) => (
                <path key={`${side}${level}`} className="thin" d={line(level, side)} />
              )),
            )}
            <g className="blue">
              <circle className="cut" cx={n(left + w * 0.12)} cy={n(top + h * 0.13)} r={7} />
              <circle className="cut" cx={n(right - w * 0.12)} cy={n(base - h * 0.13)} r={7} />
              <text
                className="note strong halo"
                x={n(left + w * 0.12 + 14)}
                y={n(top + h * 0.13 + 5)}
              >
                sure, and wrong
              </text>
              <text
                className="note strong halo"
                x={n(right - w * 0.12 - 14)}
                y={n(base - h * 0.13 + 5)}
                textAnchor="end"
              >
                lost, and then it fits
              </text>
            </g>
            <text className="note" x={left} y={base + 26}>
              sure what comes
            </text>
            <text className="note" x={right} y={base + 26} textAnchor="end">
              no idea
            </text>
            <text className="note" x={left} y={top - 10}>
              surprised
            </text>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** Two places in the brain around a chill. Only their order is known, so only that is drawn. */
export function BeforeAndAt({ children }: Caption) {
  const hump = (at: number, up: number, down: number) => (t: number) =>
    exp(-(((t - at) / (t < at ? up : down)) ** 2));
  return (
    <Drawing
      label="Two curves over time. The first, blue, rises during the 15 seconds before the chill and is falling when it comes. The second, orange, starts later and is highest at the chill itself"
      size={[640, 220]}
      narrow={[350, 220]}
      draw={(narrow) => {
        const [left, right, top, base] = [4, narrow ? 346 : 636, 34, 174];
        const x = (t: number) => left + ((right - left) * (t + 20)) / 30;
        const line = (value: (t: number) => number) =>
          curve(-20, 10, 120, (t) => [x(t), base - (base - top) * value(t)]);
        return (
          <>
            <path className="axis" d={`M${left} ${base}H${right}`} />
            <path className="dashed" d={`M${n(x(0))} ${top - 14}V${base}`} />
            <g className="blue">
              <path className="line" d={line((t) => 0.86 * hump(-6, 5.2, 4)(t))} />
              <text className="note strong" x={n(x(-6))} y={top + 4} textAnchor="middle">
                before
              </text>
            </g>
            <g className="orange">
              <path className="line" d={line(hump(0.4, 3.6, 4.2))} />
              <text className="note strong" x={n(x(0) + 24)} y={top - 4}>
                at the chill
              </text>
            </g>
            <text className="note" x={n(x(-15))} y={base + 25} textAnchor="middle">
              15 s before
            </text>
            <text className="note" x={n(x(0))} y={base + 25} textAnchor="middle">
              chill
            </text>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}
