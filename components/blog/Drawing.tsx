"use client";

import { useContext } from "react";
import { InCard } from "./Card";

/**
 * A drawing that stands still, which is what a drawing does unless time is what it explains.
 * With a `narrow` size, `draw` is also asked for a layout for phones, and the stylesheet shows one.
 */
export function Drawing({
  label,
  size,
  narrow,
  draw,
  children,
}: {
  label: string;
  size: [width: number, height: number];
  narrow?: [width: number, height: number];
  draw: (narrow: boolean) => React.ReactNode;
  children?: React.ReactNode;
}) {
  const card = useContext(InCard) !== undefined;
  const svg = (all: [number, number], small: boolean, className?: string) => (
    <svg className={className} viewBox={`0 0 ${all[0]} ${all[1]}`} role="img" aria-label={label}>
      {draw(small)}
    </svg>
  );
  if (card) return <span className="plain-moving">{svg(size, false)}</span>;
  return (
    <figure className="plain-moving">
      {svg(size, false, narrow && "wide")}
      {narrow && svg(narrow, true, "narrow")}
      {children && <figcaption>{children}</figcaption>}
    </figure>
  );
}

/** An arrow from one point to another, with a small filled head. */
export function Arrow({
  from,
  to,
  head = 8,
}: {
  from: [number, number];
  to: [number, number];
  head?: number;
}) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const [x, y] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
  const [bx, by] = [to[0] - x * head, to[1] - y * head];
  const side = head * 0.36;
  const p = (value: number) => value.toFixed(2);
  return (
    <>
      <path className="line" d={`M${p(from[0])} ${p(from[1])}L${p(bx)} ${p(by)}`} />
      <path
        d={`M${p(to[0])} ${p(to[1])}L${p(bx - y * side)} ${p(by + x * side)}L${p(bx + y * side)} ${p(by - x * side)}Z`}
      />
    </>
  );
}
