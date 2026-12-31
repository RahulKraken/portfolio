"use client";

import { between, clamp, ease, n, steps, trace, type Caption, type Point } from "./draw";
import { Arrow, Drawing, Symbol } from "./Drawing";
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

/** Where the weight is, for a line that stands at `x` on the ground and leans. */
const tip = (x: number, ground: number, long: number, lean: number): Point => [
  x + long * Math.sin(lean),
  ground - long * Math.cos(lean),
];

/**
 * The bike seen from behind, down to what matters, again and again along time: thin lines from the
 * ground to the weight. Where they crowd together each one is lighter, so they never clot.
 */
function Row({
  x,
  lean,
  ground,
  long,
  times,
  marked,
}: {
  x: (t: number) => number;
  lean: (t: number) => number;
  ground: number;
  long: number;
  times: number[];
  /** Lines near this moment step back, so the one that is marked there can be read. */
  marked?: number;
}) {
  const tips = times.map((t) => tip(x(t), ground, long, lean(t)));
  const usual = times.length > 1 ? x(times[1]) - x(times[0]) : 1;
  return times.map((t, i) => {
    const [before, after] = [tips[Math.max(0, i - 1)], tips[Math.min(tips.length - 1, i + 1)]];
    const room = Math.hypot(after[0] - before[0], after[1] - before[1]) / 2 / usual;
    const near = marked === undefined ? 1 : clamp(Math.abs(t - marked) / 0.55, 0.3);
    const ink = clamp(room, 0.42) * near;
    return (
      <g key={n(t)} style={{ opacity: n(ink) }}>
        <path className="thin" d={trace([[x(t), ground], tips[i]])} />
        <g className="blue">
          <circle cx={n(tips[i][0])} cy={n(tips[i][1])} r={2.1} />
        </g>
      </g>
    );
  });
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
const FIRST = 0.45;
const SECOND = 3.05;

/** One push to the right, and later a harder one to the left. */
const twice = (values: number[], t: number) => {
  const after = (start: number) => (t > start ? at(values, t - start) : 0);
  return after(FIRST) - 1.45 * after(SECOND);
};

/**
 * The lean at equal steps in time, each a line from the ground to the weight, and under it how far
 * the bars turn. At 18 km/h, with nobody holding on.
 */
export function OnePush() {
  return (
    <Drawing
      label="A row of thin lines standing on a time axis, each ending in a blue point, the weight. A force F pushes them over to the right, they sway back upright, and a second force from the other side does it again. One line is marked with its angle from the vertical and the weight m g. A curve below, the steering angle, follows the lean to the same side"
      size={[760, 300]}
      narrow={[340, 330]}
      draw={(narrow) => {
        const [left, right] = narrow ? [22, 316] : [48, 716];
        const [ground, zero, long] = narrow ? [220, 284, 156] : [200, 258, 152];
        const last = 7;
        const x = (t: number) => left + ((right - left) * t) / last;
        const lean = (t: number) => twice(pushed.lean, t) * 0.62;
        const at = (t: number) => tip(x(t), ground, long, lean(t));
        const times = steps(0, last, narrow ? 36 : 71);
        // The moment that is marked: the furthest lean after the first push.
        const now = times.reduce((most, t) => (t < SECOND && lean(t) > lean(most) ? t : most), 0);
        const mass = at(now);
        const arc = 74;
        const force = (start: number, side: number): [Point, Point] => {
          const [toX, high] = at(start);
          const toY = high - 15;
          return [
            [toX - side * (narrow ? 32 : 50), toY],
            [toX - side * 5, toY],
          ];
        };
        const forces = [force(FIRST, 1), force(SECOND, -1)];
        return (
          <>
            <path className="axis" d={`M${left - 14} ${ground}H${right + 24}`} />
            <Row x={x} lean={lean} ground={ground} long={long} times={times} marked={now} />
            <path className="dashed" d={`M${n(x(now))} ${ground}V${ground - long - 14}`} />
            <path className="line" d={trace([[x(now), ground], mass])} />
            <path
              className="line"
              d={trace(steps(0, lean(now), 16).map((angle) => tip(x(now), ground, arc, angle)))}
            />
            <Symbol
              x={x(now) + (arc + 14) * Math.sin(lean(now) / 2)}
              y={ground - arc - 9}
              end="middle"
            >
              θ
            </Symbol>
            <g className="blue">
              <Arrow from={mass} to={[mass[0], mass[1] + 60]} />
              <circle className="cut" cx={n(mass[0])} cy={n(mass[1])} r={7} />
              <Symbol x={mass[0] + 9} y={mass[1] + 57}>
                mg
              </Symbol>
            </g>
            {forces.map(([from, to], i) => (
              <g key={i}>
                <Arrow from={from} to={to} />
                <Symbol x={from[0]} y={from[1] - 9} end="middle">
                  F
                </Symbol>
              </g>
            ))}
            <path className="dashed" d={`M${left - 14} ${zero}H${right + 24}`} />
            <g className="orange">
              <path
                className="line"
                d={trace(
                  steps(0, last, 141).map((t): Point => [x(t), zero - twice(pushed.steer, t) * 62]),
                )}
              />
              <Symbol x={left - 12} y={zero - 9}>
                δ
              </Symbol>
            </g>
            <Symbol x={right + 24} y={ground + 19} end="end" className="soft">
              t
            </Symbol>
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

/** The same moments twice: as lines from the ground to the weight, and as points on a curve. */
export function LetGo({ children }: Caption) {
  const times = steps(0, 1.6, 17);
  return (
    <Drawing
      label="Thin lines from one point on the ground, one for every tenth of a second. The first ten lie close together near the vertical, the rest spread out faster and faster. Beside them the same angles as a curve against time: flat for a second, then steep"
      size={[640, 226]}
      narrow={[350, 420]}
      draw={(narrow) => {
        const [foot, ground, long] = narrow ? [100, 184, 168] : [40, 190, 170];
        const [left, right, top, base] = narrow ? [36, 340, 236, 392] : [316, 628, 22, 190];
        const px = (s: number) => left + ((right - left) * s) / 1.7;
        const py = (angle: number) => base - ((base - top) * degrees(angle)) / 90;
        const half = drop.findIndex((lean) => lean > Math.PI / 4) * STEP;
        return (
          <>
            <path className="axis" d={`M${foot - 34} ${ground}H${foot + long + 24}`} />
            <path className="dashed" d={`M${foot} ${ground}V${ground - long - 8}`} />
            {times.map((t) => (
              <path
                key={t}
                className="thin"
                d={trace([[foot, ground], tip(foot, ground, long, at(drop, t))])}
              />
            ))}
            <path
              className="line"
              d={trace([[foot, ground], tip(foot, ground, long, Math.PI / 4)])}
            />
            <Symbol x={foot + 30} y={ground - 82} end="middle">
              θ
            </Symbol>
            <path
              className="line"
              d={trace(steps(0, Math.PI / 4, 16).map((angle) => tip(foot, ground, 72, angle)))}
            />
            <path className="axis" d={`M${left} ${base}H${right}M${left} ${base}V${top - 6}`} />
            {[45, 90].map((angle) => (
              <g key={angle}>
                <path
                  className="dashed"
                  d={`M${left} ${n(py((angle * Math.PI) / 180))}H${right}`}
                />
                <text
                  className="note"
                  x={left - 8}
                  y={n(py((angle * Math.PI) / 180) + 5)}
                  textAnchor="end"
                >
                  {angle}°
                </text>
              </g>
            ))}
            {[0, 0.5, 1, 1.5].map((s) => (
              <text
                key={s}
                className="note"
                x={n(px(s))}
                y={base + 22}
                textAnchor={s ? "middle" : "start"}
              >
                {s ? s : "0 s"}
              </text>
            ))}
            <g className="blue">
              <path
                className="line"
                d={trace(steps(0, 1.6, 81).map((t): Point => [px(t), py(at(drop, t))]))}
              />
              {times.map((t) => {
                const [mx, my] = tip(foot, ground, long, at(drop, t));
                return (
                  <g key={t}>
                    <circle cx={n(mx)} cy={n(my)} r={2.4} />
                    <circle cx={n(px(t))} cy={n(py(at(drop, t)))} r={2.4} />
                  </g>
                );
              })}
              <circle
                className="cut"
                cx={n(tip(foot, ground, long, Math.PI / 4)[0])}
                cy={n(tip(foot, ground, long, Math.PI / 4)[1])}
                r={6}
              />
              <circle className="cut" cx={n(px(half))} cy={n(py(Math.PI / 4))} r={6} />
            </g>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

const tipped: State = [0.045, 0, 0, 0];
const locked = ride(tipped, 0, 3, true);
const free = ride(tipped, 5, 6);

/** The same small lean three times, let go together. Only the one whose bars can turn comes back. */
export function BarsLocked({ children }: Caption) {
  const three = [
    { run: locked, words: "standing still" },
    { run: locked, words: "18 km/h, bars locked" },
    { run: free, words: "18 km/h, bars free" },
  ];
  const last = 3.1;
  return (
    <Moving
      label="Three rows of thin lines standing on a time axis, all starting with the same small lean. In the first two, standing still and rolling with the bars locked, the lines tip over in the same way and lie flat after a second and a half. In the third, with the bars free, they come back upright"
      size={[640, 158]}
      narrow={[350, 420]}
      once={4.6}
      draw={(t, narrow) => {
        const now = clamp(t - 0.7, 0, last);
        const wide = narrow ? 336 : 200;
        return three.map(({ run, words }, i) => {
          const [left, ground] = narrow ? [8, 96 + i * 140] : [4 + i * 216, 104];
          const x = (s: number) => left + 10 + ((wide - (narrow ? 60 : 26)) * s) / last;
          const lean = (s: number) => leaning(run, s);
          const flat = steps(0, last, 311).find((s) => Math.abs(lean(s)) >= 1.4) ?? last;
          const until = Math.min(now, flat);
          const seen = steps(0, last, narrow ? 45 : 32).filter((s) => s <= until);
          const mass = tip(x(until), ground, 82, lean(until));
          return (
            <g key={i}>
              <path className="axis" d={`M${left} ${ground}H${left + wide}`} />
              <Row x={x} lean={lean} ground={ground} long={82} times={[...seen, until]} />
              <path className="line" d={trace([[x(until), ground], mass])} />
              <g className="blue">
                <circle className="cut" cx={n(mass[0])} cy={n(mass[1])} r={6.5} />
              </g>
              <text className="note" x={left} y={ground + 26}>
                {words}
              </text>
              <Symbol x={left + wide} y={ground + 20} end="end" className="soft">
                t
              </Symbol>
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
  { v: 3.5, name: "12.6 km/h", end: "falls", tone: "red" },
  { v: 5, name: "18 km/h", end: "stands up" },
  { v: 8, name: "28.8 km/h", end: "slowly tips in" },
].map((one) => ({ ...one, run: ride([0, 0, 0.55, 0], one.v, 9) }));

/** The same push at three speeds: the lean against time. */
export function ThreeSpeeds({ children }: Caption) {
  const last = 7;
  return (
    <Drawing
      label="Three curves of the lean against time, after the same push at three speeds. At 12.6 kilometres an hour it swings wider and wider until the bike falls. At 18 the swings die away. At 28.8 there are none, but the lean grows a little more every second"
      size={[640, 316]}
      narrow={[350, 316]}
      draw={(narrow) => {
        const [left, right] = narrow ? [4, 330] : [6, 614];
        const x = (t: number) => left + ((right - left) * t) / last;
        return speeds.map(({ run, name, end, tone }, i) => {
          const zero = 62 + i * 112;
          const until = Math.min(last, run.down);
          const spot = (t: number): Point => [x(t), zero - at(run.lean, t) * 92];
          const [ex, ey] = spot(until);
          return (
            <g key={name}>
              <path className="axis" d={`M${left} ${zero}H${right + 16}`} />
              <text className="note" x={left} y={zero - 46}>
                {name}
              </text>
              <g className={tone ?? "blue"}>
                {steps(0, last, narrow ? 71 : 106)
                  .filter((t) => t < until)
                  .map((t) => (
                    <path key={t} className="thin" d={trace([[x(t), zero], spot(t)])} />
                  ))}
                <path
                  className="line"
                  d={trace(steps(0, until, Math.ceil(until * 24)).map(spot))}
                />
                <circle className="cut" cx={n(ex)} cy={n(ey)} r={6} />
                <text
                  className="note strong"
                  x={tone ? n(ex + 16) : right + 16}
                  y={n(tone ? ey + 5 : zero - 46)}
                  textAnchor={tone ? "start" : "end"}
                >
                  {end}
                </text>
              </g>
              {i === 2 && (
                <Symbol x={right + 16} y={zero + 20} end="end" className="soft">
                  t
                </Symbol>
              )}
            </g>
          );
        });
      }}
    >
      {children}
    </Drawing>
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

/** From above: the way of the tyres and the way of the weight, joined at equal steps in time. */
export function WrongWayFirst({ children }: Caption) {
  return (
    <Moving
      label="Two curves seen from above, joined by thin lines at equal steps in time. The orange one, the tyres, first bends out to the left, then crosses under the blue one, the weight, which goes to the right from the start. Both end up turning right"
      size={[640, 236]}
      narrow={[350, 250]}
      once={4.4}
      draw={(t, narrow) => {
        // Slower than it happens, and at an even pace along the way.
        const begin = 0.32;
        const now = begin + clamp((t - 0.5) / 3.2) * (corner.seconds - begin);
        const [left, right, y, side] = narrow ? [8, 330, 66, 164] : [8, 610, 60, 164];
        const x = (s: number) => left + ((right - left) * (s - begin)) / (corner.seconds - begin);
        const tyre = (s: number): Point => [x(s), y + at(corner.tyres, s) * side];
        const weight = (s: number): Point => [x(s), y + at(corner.weight, s) * side];
        const so = steps(begin, now, 60);
        // Each name comes when its curve has passed.
        const name = (s: number) => n(between(now, s + 0.08, s + 0.3));
        const [high, low] = [0.95, 1.05];
        const [from, to] = [tyre(now), weight(now)];
        return (
          <>
            <path className="dashed" d={`M0 ${y}H${narrow ? 350 : 640}`} />
            <text className="note" x={narrow ? 350 : 640} y={y - 12} textAnchor="end">
              straight on
            </text>
            {steps(begin, corner.seconds, narrow ? 34 : 56)
              .filter((s) => s <= now)
              .map((s) => (
                <path key={s} className="thin" d={trace([tyre(s), weight(s)])} />
              ))}
            <g className="blue">
              <path className="line" d={trace(so.map(weight))} />
            </g>
            <g className="orange">
              <path className="line" d={trace(so.map(tyre))} />
            </g>
            <path className="line" d={trace([from, to])} />
            <g className="blue">
              <circle className="cut" cx={n(to[0])} cy={n(to[1])} r={6.5} />
              <text
                className="note strong"
                x={n(x(low))}
                y={n(weight(low)[1] + 30)}
                textAnchor="end"
                style={{ fillOpacity: name(low) }}
              >
                weight
              </text>
            </g>
            <g className="orange">
              <circle className="cut" cx={n(from[0])} cy={n(from[1])} r={6.5} />
              <text
                className="note strong"
                x={n(x(high))}
                y={n(tyre(high)[1] - 14)}
                textAnchor="middle"
                style={{ fillOpacity: name(high) }}
              >
                tyres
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

/** On a circle of 80 metres: the pull to the outside at five speeds, and the lean it asks for. */
export function HowFar({ children }: Caption) {
  const all = [40, 60, 80, 101, 120].map((speed) => ({
    speed,
    pull: (speed / 3.6) ** 2 / (G * 80),
  }));
  return (
    <Drawing
      label="Five lines from one point on the ground up to a level line, one for each speed. The further along the level line, the harder the pull to the outside, and the further the line leans: 9 degrees at 40 kilometres an hour, 19 at 60, 32 at 80, 45 at 101, 55 at 120. The one at 45 degrees is marked, with its weight pulling down and an equal pull to the outside"
      size={[640, 304]}
      narrow={[350, 290]}
      draw={(narrow) => {
        const [foot, unit, ground] = narrow ? [44, 176, 262] : [170, 196, 280];
        const high = ground - unit;
        const top = ({ pull }: { pull: number }): Point => [foot + unit * pull, high];
        const marked = all[3];
        const mass = top(marked);
        const lean = Math.atan(marked.pull);
        const right = narrow ? 346 : 520;
        return (
          <>
            <path className="axis" d={`M${foot - 40} ${ground}H${right}`} />
            <path className="dashed" d={`M${foot} ${ground}V${high}H${right}`} />
            {all.map((one) => (
              <g key={one.speed}>
                <path
                  className={one === marked ? "line" : "thin"}
                  d={trace([[foot, ground], top(one)])}
                />
                <text
                  className={one === marked ? "note strong" : "note"}
                  x={n(top(one)[0])}
                  y={high - 40}
                  textAnchor="middle"
                >
                  {one.speed}
                </text>
                <text
                  className={one === marked ? "note strong" : "note"}
                  x={n(top(one)[0] + 2)}
                  y={high - 18}
                  textAnchor="middle"
                >
                  {Math.round(degrees(Math.atan(one.pull)))}°
                </text>
                {one !== marked && <circle cx={n(top(one)[0])} cy={high} r={2.6} />}
              </g>
            ))}
            {!narrow && (
              <>
                <text className="note" x={foot - 24} y={high - 40} textAnchor="end">
                  km/h
                </text>
                <Symbol x={foot - 24} y={high - 17} end="end" className="soft">
                  θ
                </Symbol>
              </>
            )}
            <path
              className="line"
              d={trace(steps(0, lean, 16).map((angle) => tip(foot, ground, 64, angle)))}
            />
            <Symbol x={foot + 30} y={ground - 72} end="middle">
              θ
            </Symbol>
            <g className="blue">
              <Arrow from={mass} to={[mass[0], ground - 1]} />
              <Arrow from={mass} to={[foot + 1, high]} />
              <circle className="cut" cx={n(mass[0])} cy={high} r={7} />
              <Symbol x={mass[0] + 10} y={ground - unit * 0.42}>
                mg
              </Symbol>
              <Symbol x={foot + unit * 0.47} y={high + 24} end="middle">
                mv²/r
              </Symbol>
            </g>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}
