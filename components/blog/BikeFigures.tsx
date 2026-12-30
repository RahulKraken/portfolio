"use client";

import { between, ease, n, TAU, WIDTH, type Caption } from "./draw";
import { Moving } from "./Moving";

const G = 9.81;
const degrees = (radians: number) => (radians * 180) / Math.PI;

/** A bike and rider from behind, turned about the point where the tyres touch the ground. */
function Behind({ x, y, lean, size = 1 }: { x: number; y: number; lean: number; size?: number }) {
  return (
    <g transform={`translate(${n(x)} ${n(y)}) rotate(${n(degrees(lean))}) scale(${size})`}>
      <g data-part="part-wheels" className="second">
        <rect className="line" x={-7} y={-58} width={14} height={58} rx={7} />
      </g>
      <path className="line" d="M0 -58V-96M-30 -92H30M-20 -92Q-30 -118 0 -124Q30 -118 20 -92" />
      <g data-part="part-weight">
        <circle cx={0} cy={-100} r={8} />
      </g>
      <circle className="line" cx={0} cy={-140} r={13} />
    </g>
  );
}

/** Left alone and standing still, the lean only ever grows. */
export function FallFigure({ children }: Caption) {
  const x = 320;
  const y = 186;
  return (
    <Moving
      label="A bike standing still, seen from behind, tips slowly and then quickly onto its side"
      size={[WIDTH, 206]}
      from={2.5}
      draw={(t) => {
        const at = t % 5.4;
        const side = Math.floor(t / 5.4) % 2 ? -1 : 1;
        const lean =
          side * Math.min(1.36, 0.012 * Math.cosh(1.75 * at)) * (1 - between(at, 4.7, 5.3));
        const weight = x + Math.sin(lean) * 100;
        return (
          <>
            <path className="line" d={`M90 ${y}H550`} />
            <path className="dotted" d={`M${n(weight)} ${n(y - Math.cos(lean) * 100)}V${y}`} />
            <Behind x={x} y={y} lean={lean} />
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/**
 * The weight on top is an upside-down pendulum on a moving base: it speeds up towards the side it
 * leans to, and the wheels are always the lean's width away from it. The two waves of lean below
 * give both paths exactly.
 */
const sway = [
  { size: 0.085, speed: 2.1, start: 0 },
  { size: 0.05, speed: 3.3, start: 1.2 },
];
const HEIGHT = 1;

export function CatchFigure({ children }: Caption) {
  const now = 600;
  const middle = 104;
  const scale = 170;
  const lean = (t: number) =>
    sway.reduce((sum, s) => sum + s.size * Math.sin(s.speed * t + s.start), 0);
  const weight = (t: number) =>
    sway.reduce((sum, s) => sum - (G / s.speed ** 2) * s.size * Math.sin(s.speed * t + s.start), 0);
  const wheels = (t: number) => weight(t) - HEIGHT * lean(t);
  return (
    <Moving
      label="Left, a rolling bike seen from behind sways a little. Right, seen from above, the path of its wheels weaves from side to side under the path of its weight"
      size={[WIDTH, 212]}
      from={1.4}
      draw={(t) => {
        const path = (of: (t: number) => number) => {
          let d = "";
          for (let x = 250; x <= now; x += 3)
            d += `${d ? "L" : "M"}${x} ${n(middle + scale * of(t - (now - x) / 70))}`;
          return d;
        };
        return (
          <>
            <path className="faint" d="M20 186H190" />
            <Behind x={105 + 60 * wheels(t)} y={186} lean={lean(t)} />
            <g data-part="part-weight">
              <path className="line" d={path(weight)} />
              <circle cx={now} cy={n(middle + scale * weight(t))} r={6} />
            </g>
            <g data-part="part-wheels" className="second">
              <path className="line" d={path(wheels)} />
              <circle cx={now} cy={n(middle + scale * wheels(t))} r={6} />
            </g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** To lean right the wheels have to leave to the left first. */
const START = 0.6;
const TIP = 0.8;
const LEAN = 0.36;
const STEP = 0.02;
const turnLean = (t: number) => LEAN * ease((t - START) / TIP);
const turnPath = (() => {
  const points: { t: number; weight: number; wheels: number }[] = [];
  let speed = 0;
  let weight = 0;
  for (let t = 0; t <= 2.2; t += STEP) {
    speed += G * Math.tan(turnLean(t)) * STEP;
    weight += speed * STEP;
    points.push({ t, weight, wheels: weight - HEIGHT * Math.sin(turnLean(t)) });
  }
  return points;
})();

export function CountersteerFigure({ children }: Caption) {
  const left = 236;
  const top = 58;
  const scale = 46;
  return (
    <Moving
      label="Seen from above, the wheels first move left, the bike leans right, and then both paths curve to the right"
      size={[WIDTH, 212]}
      from={1.5}
      draw={(t) => {
        const at = Math.min(2.18, (t % 4.2) * 0.8);
        const last = Math.min(turnPath.length - 1, Math.round(at / STEP));
        const x = (time: number) => left + time * 176;
        const path = (key: "weight" | "wheels", to: number) =>
          `M${turnPath
            .slice(0, to + 1)
            .map((p) => `${n(x(p.t))} ${n(top + p[key] * scale)}`)
            .join("L")}`;
        const point = turnPath[last];
        return (
          <>
            <path className="faint" d="M10 186H180" />
            <Behind x={84} y={186} lean={turnLean(at)} />
            <path className="faint" d={path("weight", turnPath.length - 1)} />
            <path className="faint" d={path("wheels", turnPath.length - 1)} />
            <g data-part="part-weight">
              <path className="line" d={path("weight", last)} />
              <circle cx={n(x(point.t))} cy={n(top + point.weight * scale)} r={6} />
            </g>
            <g data-part="part-wheels" className="second">
              <path className="line" d={path("wheels", last)} />
              <circle cx={n(x(point.t))} cy={n(top + point.wheels * scale)} r={6} />
            </g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

function Arrow({ from, to }: { from: [number, number]; to: [number, number] }) {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const wing = (turn: number) =>
    `L${n(to[0] - 9 * Math.cos(angle + turn))} ${n(to[1] - 9 * Math.sin(angle + turn))}`;
  return (
    <path
      className="line"
      d={`M${n(from[0])} ${n(from[1])}L${n(to[0])} ${n(to[1])}${wing(0.45)}M${n(to[0])} ${n(to[1])}${wing(-0.45)}`}
    />
  );
}

/** In a steady turn the lean is the angle at which weight and turn pull through the tyres. */
export function LeanFigure({ children }: Caption) {
  const radius = 80;
  const x = 250;
  const y = 206;
  const pull = 62;
  return (
    <Moving
      label="A bike in a bend leans further as its speed goes up, reaching about 45 degrees at 100 kilometres an hour"
      size={[WIDTH, 226]}
      from={3.6}
      draw={(t) => {
        const kmh = 70 + 32 * Math.sin((TAU * t) / 11 - 0.6);
        const speed = kmh / 3.6;
        const side = speed ** 2 / (radius * G);
        const lean = Math.atan(side);
        const at: [number, number] = [x + 100 * Math.sin(lean), y - 100 * Math.cos(lean)];
        const down: [number, number] = [at[0], at[1] + pull];
        const out: [number, number] = [at[0] - pull * side, at[1]];
        return (
          <>
            <path className="line" d={`M60 ${y}H420`} />
            <Behind x={x} y={y} lean={lean} />
            <path className="faint" d={`M${x} ${y}V${y - 60}`} />
            <g id="part-gravity">
              <Arrow from={at} to={down} />
            </g>
            <g id="part-turn">
              <Arrow from={at} to={out} />
            </g>
            <g id="part-sum" className="second">
              <Arrow from={at} to={[out[0], down[1]]} />
            </g>
            <text x={480} y={104}>
              {Math.round(kmh)} km/h
            </text>
            <text className="second" x={480} y={138}>
              {Math.round(degrees(lean))}° of lean
            </text>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}
