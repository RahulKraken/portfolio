"use client";

import { between, clamp, ease, n, type Caption } from "./draw";
import { Moving } from "./Moving";

/* Orange is the tyres, blue is the weight and how it leans, red is a bike on the ground.

   The bicycle in these drawings is the one in Meijaard, Papadopoulos, Ruina and Schwab (2007), with
   their numbers: lean and steer close to upright, nobody holding on. It stays up by itself between
   4.29 and 6.02 metres a second. The check is in blog/bikes/whipple.py. */

const G = 9.81;
const degrees = (radians: number) => (radians * 180) / Math.PI;

type State = [lean: number, steer: number, leanRate: number, steerRate: number];

const M = [80.81722, 2.31941332208709, 0.29784188199686];
const det = M[0] * M[2] - M[1] * M[1];

/** How lean and steer change from one moment to the next. With the bars locked steer stays zero. */
function change([lean, steer, p, q]: State, v: number, locked: boolean): State {
  const push =
    -(v * 33.86641391492494 * q) -
    G * (-80.95 * lean - 2.59951685249872 * steer) -
    v * v * 76.59734589573222 * steer;
  if (locked) return [p, 0, push / M[0], 0];
  const turn =
    -v * (-0.85035641456978 * p + 1.6854039739756 * q) -
    G * (-2.59951685249872 * lean - 0.80329488458618 * steer) -
    v * v * 2.65431523794604 * steer;
  return [p, q, (M[2] * push - M[1] * turn) / det, (M[0] * turn - M[1] * push) / det];
}

const STEP = 0.01;

type Ride = { lean: number[]; steer: number[]; down: number };

/** Lets the bicycle go and writes down its lean and how far the bars turn. */
function ride(start: State, v: number, seconds: number, locked = false): Ride {
  let state = start;
  const run: Ride = { lean: [], steer: [], down: Infinity };
  const add = (a: State, b: State, by: number) => a.map((x, i) => x + b[i] * by) as State;
  for (let k = 0; k <= seconds / STEP; k++) {
    run.lean.push(state[0]);
    run.steer.push(state[1]);
    if (Math.abs(state[0]) > 0.6 && run.down === Infinity) run.down = k * STEP;
    const a = change(state, v, locked);
    const b = change(add(state, a, STEP / 2), v, locked);
    const c = change(add(state, b, STEP / 2), v, locked);
    const d = change(add(state, c, STEP), v, locked);
    state = state.map((x, i) => x + ((a[i] + 2 * b[i] + 2 * c[i] + d[i]) * STEP) / 6) as State;
  }
  return run;
}

const at = (values: number[], t: number) => {
  const k = clamp(t / STEP, 0, values.length - 1);
  const i = Math.min(values.length - 2, Math.floor(k));
  return values[i] + (values[i + 1] - values[i]) * (k - i);
};

/** The lean at a time. A bike past the point of no return goes down the rest of the way. */
const leaning = (run: Ride, t: number) => {
  if (t <= run.down) return at(run.lean, t);
  const last = at(run.lean, run.down);
  const rate = (last - at(run.lean, run.down - 0.05)) / 0.05;
  const more = t - run.down;
  return Math.sign(last) * Math.min(1.42, Math.abs(last) + Math.abs(rate) * more + 3 * more * more);
};

/** A rider from behind, turned about the point where the tyres touch the ground. */
function Rider({
  x,
  y,
  lean,
  size = 1,
  weight,
}: {
  x: number;
  y: number;
  lean: number;
  size?: number;
  weight?: boolean;
}) {
  // Lying down, it rests on its side and not on the middle of the tyre.
  const up = 17 * size * Math.sin(Math.min(Math.abs(lean), Math.PI / 2)) ** 6;
  return (
    <g transform={`translate(${n(x)} ${n(y - up)}) rotate(${n(degrees(lean))}) scale(${size})`}>
      <g className="orange">
        <rect className="ring" x={-8} y={-52} width={16} height={52} rx={8} />
        <rect
          className="fill"
          x={-8}
          y={-52}
          width={16}
          height={52}
          rx={8}
          style={{ fillOpacity: 0.2 }}
        />
      </g>
      <path d="M-6 -48L-9 -62Q-15 -63 -15 -58L-17 -46Q-17 -41 -13 -40L-9 -41Q-9 -44 -11 -46ZM6 -48L9 -62Q15 -63 15 -58L17 -46Q17 -41 13 -40L9 -41Q9 -44 11 -46Z" />
      <path d="M-10 -76Q-25 -74 -27 -64Q-27 -56 -16 -44L-11 -47Q-17 -57 -17 -62Q-10 -64 -4 -68ZM10 -76Q25 -74 27 -64Q27 -56 16 -44L11 -47Q17 -57 17 -62Q10 -64 4 -68Z" />
      <path d="M-15 -78Q-19 -98 -15 -105Q-8 -112 0 -112Q8 -112 15 -105Q19 -98 15 -78Q0 -70 -15 -78Z" />
      <path className="limb" d="M-13 -103Q-28 -100 -31 -92L-27 -82M13 -103Q28 -100 31 -92L27 -82" />
      <path className="line" d="M-36 -81H-22M36 -81H22" />
      <path className="ring" d="M-11 -78Q0 -73 11 -78L6 -62H-6Z" />
      <ellipse className="cut" cx={0} cy={-119} rx={11} ry={12} />
      {weight && (
        <g className="blue">
          <circle className="cut" cx={0} cy={-92} r={6.5} />
        </g>
      )}
    </g>
  );
}

/** A push isn't a blow: it grows and fades over half a second, so the bike speeds up from rest. */
const smooth = (values: number[]) => {
  const length = 50;
  const force = Array.from({ length }, (_, i) => ease((i + 1) / length) - ease(i / length));
  return values.map((_, k) =>
    force.reduce((sum, part, i) => sum + (k >= i ? part * values[k - i] : 0), 0),
  );
};
const blow = ride([0, 0, 1.9, 0], 5, 8);
const pushed = { lean: smooth(blow.lean), steer: smooth(blow.steer) };
const EVERY = 2.4;

/** A push from one side, then from the other, over and over. */
const again = (values: number[], t: number) => {
  const now = ((t % (2 * EVERY)) + 2 * EVERY) % (2 * EVERY);
  let sum = 0;
  for (let k = 0; k < 4; k++) sum += (k % 2 ? -1 : 1) * at(values, now + k * EVERY);
  // Halfway through, the push from the other side.
  if (now >= EVERY) sum += -at(values, now - EVERY);
  return sum;
};

/** At 18 km/h with nobody holding on, a row of moments, each a little later than the next. */
export function OnePush() {
  return (
    <Moving
      label="A row of riders seen from behind, one moment after the other. A push tips them to one side, they sway back upright, and a push from the other side follows. Below, two lines: the lean, and the front wheel turning to the same side a moment later"
      size={[760, 300]}
      narrow={[340, 300]}
      from={1.1}
      draw={(t, narrow) => {
        const width = narrow ? 340 : 760;
        const riders = narrow ? 3 : 7;
        const gap = width / riders;
        const time = (x: number) => t - (x / gap) * 0.34;
        const line = (values: number[], y: number) => {
          let d = "";
          for (let x = 62; x <= width; x += 4)
            d += `${d ? "L" : "M"}${x} ${n(y - again(values, time(x)) * 62)}`;
          return d;
        };
        return (
          <>
            <path className="faint" d={`M0 152H${width}`} />
            {Array.from({ length: riders }, (_, i) => {
              const x = (i + 0.5) * gap;
              return <Rider key={i} x={x} y={152} lean={again(pushed.lean, time(x))} />;
            })}
            <g className="blue">
              <text className="note strong" x={0} y={213}>
                lean
              </text>
              <path className="line" d={line(pushed.lean, 208)} />
            </g>
            <g className="orange">
              <text className="note strong" x={0} y={267}>
                bars
              </text>
              <path className="line" d={line(pushed.steer, 262)} />
            </g>
          </>
        );
      }}
    />
  );
}

/** A stick with its foot on the ground, tipped by one degree and let go. */
const drop = (() => {
  let [lean, rate] = [Math.PI / 180, 0];
  const all: number[] = [];
  const pull = 9.826;
  for (let k = 0; k <= 1.7 / STEP; k++) {
    all.push(lean);
    const mid = lean + (rate * STEP) / 2;
    rate += pull * Math.sin(mid) * STEP;
    lean = Math.min(1.45, lean + rate * STEP);
  }
  return all;
})();

export function LetGo({ children }: Caption) {
  return (
    <Moving
      label="A bike standing still is let go one degree off upright. For a second almost nothing happens, then it drops. A curve beside it shows the lean against time"
      size={[640, 220]}
      narrow={[350, 380]}
      from={1.75}
      draw={(t, narrow) => {
        const now = clamp((t % 4.6) - 0.4, 0, 1.68);
        const back = between(t % 4.6, 3.7, 4.4);
        const lean = at(drop, now) * (1 - back);
        const [left, right, top, base] = narrow ? [4, 336, 220, 350] : [350, 624, 30, 180];
        const px = (s: number) => left + ((right - left) * s) / 1.7;
        const py = (a: number) => base - ((base - top) * degrees(a)) / 90;
        let d = "";
        for (let s = 0; s <= now + 0.001; s += 0.02)
          d += `${d ? "L" : "M"}${n(px(s))} ${n(py(at(drop, s)))}`;
        d += `L${n(px(now))} ${n(py(at(drop, now)))}`;
        return (
          <>
            <path className="faint" d={narrow ? "M20 170H330" : "M10 180H300"} />
            <Rider x={narrow ? 130 : 112} y={narrow ? 170 : 180} lean={lean} size={1.15} weight />
            <path className="faint" d={`M${left} ${base}H${right}`} />
            {[0, 0.5, 1, 1.5].map((s) => (
              <text
                key={s}
                className="note"
                x={n(px(s))}
                y={base + 21}
                textAnchor={s ? "middle" : "start"}
              >
                {s ? s : "0 s"}
              </text>
            ))}
            {[45, 90].map((a) => (
              <g key={a}>
                <path className="dotted" d={`M${left} ${n(py((a * Math.PI) / 180))}H${right}`} />
                <text className="note" x={left} y={n(py((a * Math.PI) / 180) - 6)}>
                  {a}°
                </text>
              </g>
            ))}
            <g className="blue" style={{ opacity: n((1 - back) * between(t % 4.6, 0, 0.35)) }}>
              <path className="line" d={d} />
              <circle cx={n(px(now))} cy={n(py(at(drop, now)))} r={4.5} />
            </g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

const tipped: State = [0.045, 0, 0, 0];
const locked = ride(tipped, 0, 3, true);
const free = ride(tipped, 5, 6);

/** The same small lean three times. Only the one whose bars can turn comes back. */
export function BarsLocked({ children }: Caption) {
  const three = [
    { run: locked, words: ["standing still"] },
    { run: locked, words: ["18 km/h,", "bars locked"] },
    { run: free, words: ["18 km/h,", "bars free"] },
  ];
  return (
    <Moving
      label="Three bikes start with the same small lean. The one standing still and the one rolling with locked bars fall over together. The third, whose bars are free, comes back up"
      size={[640, 216]}
      narrow={[350, 216]}
      from={2.05}
      draw={(t, narrow) => {
        const now = (t % 5.6) - 0.5;
        const back = between(now, 4.1, 4.8);
        const width = narrow ? 350 : 640;
        return three.map(({ run, words }, i) => {
          const x = (width * (i + 0.5)) / 3 - (i < 2 ? (narrow ? 22 : 40) : 0);
          return (
            <g key={i}>
              <path
                className="faint"
                d={`M${n((width * i) / 3 + 6)} 150H${n((width * (i + 1)) / 3 - 6)}`}
              />
              <Rider
                x={x}
                y={150}
                lean={leaning(run, Math.max(0, now)) * (1 - back) + 0.045 * back}
                size={narrow ? 0.78 : 1}
              />
              {words.map((word, k) => (
                <text
                  key={k}
                  className="note"
                  x={n((width * (i + 0.5)) / 3)}
                  y={176 + k * 20}
                  textAnchor="middle"
                >
                  {word}
                </text>
              ))}
            </g>
          );
        });
      }}
    >
      {children}
    </Moving>
  );
}

const speeds = [
  { v: 3.5, name: "12.6 km/h", end: "falls" },
  { v: 5, name: "18 km/h", end: "stands up" },
  { v: 8, name: "28.8 km/h", end: "slowly tips in" },
].map((one) => ({ ...one, run: ride([0, 0, 0.55, 0], one.v, 9) }));

/** The same push at three speeds. */
export function ThreeSpeeds({ children }: Caption) {
  const row = 108;
  const last = 7;
  return (
    <Moving
      label="The same push at three speeds, with the lean drawn over seven seconds. At 12.6 kilometres an hour the bike sways wider and wider and falls. At 18 it settles. At 28.8 it stops swaying at once but leans a little more every second"
      size={[640, 336]}
      narrow={[350, 336]}
      from={5.4}
      draw={(t, narrow) => {
        const now = clamp((t % 10) - 0.4, 0, last);
        const back = between(t % 10, 9, 9.6);
        const left = narrow ? 84 : 180;
        const right = narrow ? 344 : 632;
        const x = (s: number) => left + ((right - left) * s) / last;
        return speeds.map(({ run, name, end }, i) => {
          const y = 58 + i * row;
          const until = Math.min(now, run.down);
          let d = "";
          for (let s = 0; s <= until; s += 0.03)
            d += `${d ? "L" : "M"}${n(x(s))} ${n(y - at(run.lean, s) * 84)}`;
          d += `L${n(x(until))} ${n(y - at(run.lean, until) * 84)}`;
          const fell = now > run.down;
          const lean = leaning(run, now) * (1 - back);
          return (
            <g key={name}>
              <Rider x={narrow ? 34 : 60} y={y + 42} lean={-lean} size={0.72} />
              <path className="faint" d={`M${left} ${y}H${right}`} />
              <text className="note" x={left} y={y - 36}>
                {name}
              </text>
              <g
                className={fell ? "red" : "blue"}
                style={{ opacity: n((1 - back) * between(t % 10, 0, 0.35)) }}
              >
                <path className="line" d={d} />
                <circle cx={n(x(until))} cy={n(y - at(run.lean, until) * 84)} r={4} />
                <text
                  className="note strong"
                  x={right}
                  y={y - 36}
                  textAnchor="end"
                  style={{
                    fillOpacity: n(
                      i ? between(now, 4.5, 5.2) : between(now, run.down, run.down + 0.5),
                    ),
                  }}
                >
                  {end}
                </text>
              </g>
            </g>
          );
        });
      }}
    >
      {children}
    </Moving>
  );
}

/* Going into a corner. The weight can only be pushed the way the bike leans, so it moves right from
   the first moment. The tyres are the weight's place less the width of the lean. */
const HIGH = 0.6;
const corner = (() => {
  const lean: number[] = [];
  const weight: number[] = [];
  const tyres: number[] = [];
  let [side, speed] = [0, 0];
  for (let k = 0; k <= 3.4 / STEP; k++) {
    const angle = 0.42 * ease((k * STEP - 0.5) / 1.1);
    speed += G * Math.tan(angle) * STEP;
    side += speed * STEP;
    lean.push(angle);
    weight.push(side);
    tyres.push(side - HIGH * Math.sin(angle));
  }
  // Drawn until the weight is this far to the side.
  const seconds = weight.findIndex((far) => far > 0.9) * STEP;
  return { lean, weight, tyres, seconds };
})();

export function WrongWayFirst({ children }: Caption) {
  return (
    <Moving
      label="From above, the tyres first swing out to the left, then cross under the weight and turn right. From behind, the bike tips to the right while its tyres go left"
      size={[640, 236]}
      narrow={[350, 330]}
      from={1.42}
      draw={(t, narrow) => {
        const cycle = t % 5;
        const now = clamp(cycle - 0.3, 0, corner.seconds);
        const out = 1 - between(cycle, 4.2, 4.7);
        const seen = between(cycle, 0, 0.25) * out;
        const [left, y] = narrow ? [6, 222] : [250, 58];
        const long = (narrow ? 330 : 380) / corner.seconds;
        const side = narrow ? 100 : 170;
        const line = (values: number[]) => {
          let d = "";
          for (let s = 0; s <= now; s += 0.02)
            d += `${d ? "L" : "M"}${n(left + s * long)} ${n(y + at(values, s) * side)}`;
          return `${d}L${n(left + now * long)} ${n(y + at(values, now) * side)}`;
        };
        const lean = at(corner.lean, now);
        const shift = at(corner.tyres, now);
        const [bx, by] = narrow ? [150, 160] : [96, 196];
        return (
          <>
            <path className="faint" d={narrow ? "M20 160H330" : "M4 196H206"} />
            <g style={{ opacity: n(seen) }}>
              <Rider x={bx + Math.min(shift, 0.3) * 120} y={by} lean={lean} size={1.1} weight />
            </g>
            <path className="dotted" d={`M${left} ${y}H${narrow ? 344 : 634}`} />
            <text className="note" x={narrow ? 344 : 634} y={y - 12} textAnchor="end">
              straight on
            </text>
            <g style={{ opacity: n(seen) }}>
              <g className="blue">
                <path className="line" d={line(corner.weight)} />
                <circle
                  cx={n(left + now * long)}
                  cy={n(y + at(corner.weight, now) * side)}
                  r={4.5}
                />
              </g>
              <g className="orange">
                <path className="line" d={line(corner.tyres)} />
                <circle cx={n(left + now * long)} cy={n(y + shift * side)} r={4.5} />
              </g>
            </g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** On a circle of 80 metres, how far a bike leans at each speed, and what the tyres must hold. */
export function HowFar({ children }: Caption) {
  return (
    <Moving
      label="A bike on a circle of 80 metres leans further the faster it goes: 9 degrees at 40 kilometres an hour, 45 at 101, 55 at 120. The sideways push on the tyres grows from 0.16 to 1.4 times its weight"
      size={[640, 230]}
      narrow={[350, 330]}
      from={4.1}
      draw={(t, narrow) => {
        const speed = 80 - 40 * Math.cos((t * Math.PI * 2) / 11);
        const pull = (speed / 3.6) ** 2 / (G * 80);
        const lean = Math.atan(pull);
        const [x, y] = narrow ? [110, 176] : [150, 200];
        const size = 1.25;
        const high = 82 * size;
        const [wx, wy] = [x + Math.sin(lean) * high, y - Math.cos(lean) * high];
        const unit = 58;
        const rows = [
          [`${Math.round(speed)} km/h`, "on a circle of 80 m"],
          [`${Math.round(degrees(lean))}°`, "of lean"],
          [`${pull.toFixed(2)}`, "times its weight, sideways"],
        ];
        const arrow = (toX: number, toY: number) => {
          const long = Math.hypot(toX - wx, toY - wy) || 1;
          const [ux, uy] = [(toX - wx) / long, (toY - wy) / long];
          return `M${n(wx)} ${n(wy)}L${n(toX)} ${n(toY)}M${n(toX - ux * 7 - uy * 4)} ${n(toY - uy * 7 + ux * 4)}L${n(toX)} ${n(toY)}L${n(toX - ux * 7 + uy * 4)} ${n(toY - uy * 7 - ux * 4)}`;
        };
        return (
          <>
            <path className="faint" d={narrow ? "M10 176H340" : "M10 200H380"} />
            <Rider x={x} y={y} lean={lean} size={size} />
            <path className="dotted" d={`M${x} ${y}L${n(wx)} ${n(wy)}`} />
            <g className="blue">
              <circle cx={n(wx)} cy={n(wy)} r={5.5} />
              <path className="line" d={arrow(wx, wy + unit)} />
              <path className="line" d={arrow(wx - unit * pull, wy)} />
            </g>
            {rows.map(([value, text], i) => (
              <g key={i}>
                <text
                  className="number"
                  x={narrow ? 76 : 440}
                  y={(narrow ? 226 : 62) + i * (narrow ? 34 : 54)}
                  textAnchor={narrow ? "end" : "start"}
                >
                  {value}
                </text>
                <text
                  className="note"
                  x={narrow ? 90 : 440}
                  y={(narrow ? 226 : 82) + i * (narrow ? 34 : 54)}
                >
                  {text}
                </text>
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
