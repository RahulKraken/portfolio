"use client";

import { useContext } from "react";
import { InCard } from "./Card";
import { n, on, path, trace, type Bend, type Point } from "./draw";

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

/** The one arrowhead every drawing uses, pointing away from `from`. */
function Head({ from, to, size = 8 }: { from: Point; to: Point; size?: number }) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const [x, y] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
  const [bx, by] = [to[0] - x * size, to[1] - y * size];
  const side = size * 0.34;
  return (
    <path
      className="head"
      d={`M${n(to[0])} ${n(to[1])}L${n(bx - y * side)} ${n(by + x * side)}L${n(bx + y * side)} ${n(by - x * side)}Z`}
    />
  );
}

/** A straight arrow, for a force or a direction. */
export function Arrow({ from, to }: { from: Point; to: Point }) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const back = (k: 0 | 1) => to[k] - ((to[k] - from[k]) / long) * 7;
  return (
    <>
      <path className="line" d={trace([from, [back(0), back(1)]])} />
      <Head from={from} to={to} />
    </>
  );
}

/** Letters that the text font doesn't have, drawn from STIX Two Text Italic (SIL Open Font License). */
const greek = {
  θ: {
    wide: 51.3,
    d: "M20.5 1.4Q13.8 1.4 9.4 -3.9Q5 -9.2 5 -20.8Q5 -29 6.5 -36.6Q8.1 -44.2 10.9 -50.6Q13.8 -56.9 17.6 -61.7Q21.4 -66.4 25.9 -69.1Q30.4 -71.7 35.3 -71.7Q40.1 -71.7 43.2 -68.7Q46.2 -65.6 47.7 -60.2Q49.2 -54.7 49.2 -47.4Q49.2 -36 47 -27Q44.7 -17.9 40.7 -11.6Q36.7 -5.3 31.6 -2Q26.4 1.4 20.5 1.4ZM22.5 -7.3Q28.4 -7.3 32.6 -10.6Q36.7 -13.9 39.3 -19.4Q41.9 -24.9 43.1 -31.6Q44.3 -38.3 44.3 -45Q44.3 -49.7 43.2 -53.8Q42.1 -57.9 39.7 -60.5Q37.2 -63 33.3 -63Q27.8 -63 23.6 -59.5Q19.3 -56.1 16.4 -50.5Q13.4 -44.9 11.9 -38.2Q10.4 -31.5 10.4 -25Q10.4 -18 12.3 -14.2Q14.2 -10.3 17.1 -8.8Q19.9 -7.3 22.5 -7.3ZM44.7 -33.8H9.6L10.6 -39.1H45.4Z",
  },
  δ: {
    wide: 46.9,
    d: "M16.9 1.4Q11.8 1.4 8.7 -0.7Q5.5 -2.7 4.1 -6.3Q2.7 -9.9 2.7 -14.6Q2.7 -20.4 4 -25.2Q5.2 -30.1 7.5 -33.9Q9.8 -37.6 13 -40.2Q16.2 -42.9 20.1 -44.3Q24.1 -45.7 28.7 -45.8L34.1 -38.7Q27.3 -38.8 21.3 -36.7Q15.3 -34.6 11.6 -30Q7.8 -25.4 7.8 -18Q7.8 -13.4 10.5 -10.2Q13.1 -7 18.7 -7Q22.8 -7 26.8 -8.7Q30.8 -10.4 33.5 -14.4Q36.1 -18.5 36.1 -25.7Q36.1 -30 34.9 -33.5Q33.7 -36.9 31.6 -40L26.7 -44.1L27.3 -46.5Q25.5 -48.1 23.4 -50.2Q21.2 -52.4 19.6 -55.2Q18 -57.9 18 -61.2Q18 -64.4 19.6 -66.3Q21.2 -68.3 23.7 -69.3Q26.1 -70.3 28.6 -70.7Q31 -71 32.6 -71Q36.5 -71 40.2 -70.2Q44 -69.4 46.5 -67.7Q48.9 -65.9 48.9 -62.9Q48.9 -60.9 48 -59.7Q47 -58.5 45.2 -57.7H44.1Q42.3 -59.8 40.2 -61.6Q38.2 -63.4 35.6 -64.6Q33 -65.7 29.4 -65.7Q25.7 -65.7 24.4 -64.7Q23 -63.6 23 -61.8Q23 -59.4 25.1 -57.3Q27.1 -55.2 30.2 -52.8Q33.2 -50.3 36.2 -47.1Q39.2 -43.8 41.2 -39.2Q43.3 -34.5 43.3 -28Q43.3 -21.9 41.7 -16.6Q40 -11.2 36.7 -7.2Q33.4 -3.2 28.4 -0.9Q23.5 1.4 16.9 1.4Z",
  },
};

/** A quantity: always in slanted letters, as in a formula. */
export function Symbol({
  x,
  y,
  children,
  end,
  className = "",
}: {
  x: number;
  y: number;
  children: string;
  /** Stands to the left of `x`, or around it. */
  end?: "middle" | "end";
  className?: string;
}) {
  const letter = greek[children as keyof typeof greek];
  if (!letter)
    return (
      <text className={`symbol halo ${className}`} x={n(x)} y={n(y)} textAnchor={end ?? "start"}>
        {children}
      </text>
    );
  const size = 0.185;
  const back = end === "end" ? 1 : end === "middle" ? 0.5 : 0;
  return (
    <path
      className={`letter halo ${className}`}
      d={letter.d}
      transform={`translate(${n(x - back * letter.wide * size)} ${n(y)}) scale(${size})`}
    />
  );
}

/** A curved connector, with the same head as an arrow. `thin` ones stay in the background. */
export function Bent({
  curve,
  thin,
  head = true,
}: {
  curve: Bend;
  thin?: boolean;
  head?: boolean;
}) {
  return (
    <>
      <path className={thin ? "thin" : "line"} d={path(curve)} />
      {head && <Head from={on(curve, 0.94)} to={curve[3]} size={thin ? 6 : 8} />}
    </>
  );
}

/**
 * Code in a drawing. The width is fixed, so a curve can end on a letter whatever font the reader
 * has. `lit` colours some of the letters: from, to, colour.
 */
export function Mono({
  x,
  y,
  children,
  end,
  wide,
  halo,
  lit = [],
}: {
  x: number;
  y: number;
  children: string;
  end?: "middle" | "end";
  wide?: number;
  halo?: boolean;
  lit?: (number | string)[][];
}) {
  const width = wide ?? children.length * 8.1;
  const parts: { text: string; tone?: string }[] = [];
  let at = 0;
  for (const [from, to, tone] of lit as [number, number, string][]) {
    parts.push({ text: children.slice(at, from) }, { text: children.slice(from, to), tone });
    at = to;
  }
  parts.push({ text: children.slice(at) });
  return (
    <text
      className={`code${halo ? " halo" : ""}`}
      x={n(x)}
      y={n(y)}
      textAnchor={end ?? "start"}
      textLength={n(width)}
      xmlSpace="preserve"
      style={{ fontSize: `${n((width / children.length / 8.1) * 13.5)}px` }}
    >
      {parts.map(({ text, tone }, i) => (
        <tspan key={i} className={tone}>
          {text}
        </tspan>
      ))}
    </text>
  );
}
