import { n } from "./draw";

/** A word in a thin box, the way every drawing here shows a thing. */
export function Box({
  x,
  y,
  w,
  h = 34,
  tone,
  on = 0,
  mono,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  /** orange, blue, or red. Without one the box is grey. */
  tone?: string;
  /** How strongly it is filled, 0 to 1. */
  on?: number;
  mono?: boolean;
  children: React.ReactNode;
}) {
  return (
    <g className={tone}>
      <rect className="box" x={n(x)} y={n(y)} width={n(w)} height={h} rx={3} />
      <rect
        className="fill"
        x={n(x)}
        y={n(y)}
        width={n(w)}
        height={h}
        rx={3}
        style={{ fillOpacity: n(on) }}
      />
      <text
        className={mono ? "code" : "word"}
        x={n(x + w / 2)}
        y={n(y + h / 2 + (mono ? 5 : 6))}
        textAnchor="middle"
      >
        {children}
      </text>
    </g>
  );
}
