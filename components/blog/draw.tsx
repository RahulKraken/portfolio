import { travel } from "@/lib/motion";

/** Small helpers shared by the moving drawings. */
export const TAU = Math.PI * 2;
export const WIDTH = 640;

/** Fixed decimals, so the server and the browser write the same path. */
export const n = (value: number) => value.toFixed(2);

export function curve(y: (x: number) => number, from = 0, to = WIDTH, step = 2) {
  let d = "";
  for (let x = from; x <= to; x += step) d += `${d ? "L" : "M"}${n(x)} ${n(y(x))}`;
  return d;
}

export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));

/** From 0 to 1 the way everything here moves: from rest, up to speed, and slowly to a stop. */
export const ease = travel;

/** 0 before `from`, 1 after `to`, and `ease` between. */
export const between = (x: number, from: number, to: number) => ease((x - from) / (to - from));

/** 1 at zero distance, fading out over `reach`. */
export const near = (distance: number, reach: number) =>
  Math.max(0, 1 - Math.abs(distance) / reach);

/** The same fraction between 0 and 1 for the same number, on the server and in the browser. */
export const chance = (seed: number) => {
  const x = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  return (((((x ^ (x >>> 13)) * 0.61803) % 1000) + 1000) % 1000) / 1000;
};

/** A point some way along straight lines, and how the walk is split over them. */
export function along(points: [number, number][], share: number): [number, number] {
  const lengths = points
    .slice(1)
    .map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = clamp(share) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) {
      const f = lengths[i] ? Math.min(1, left / lengths[i]) : 0;
      return [
        points[i][0] + (points[i + 1][0] - points[i][0]) * f,
        points[i][1] + (points[i + 1][1] - points[i][1]) * f,
      ];
    }
    left -= lengths[i];
  }
  return points[0];
}

export type Caption = { children: React.ReactNode };
