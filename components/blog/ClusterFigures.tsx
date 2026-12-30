"use client";

import { along, between, clamp, ease, n, near, WIDTH, type Caption } from "./draw";
import { Moving } from "./Moving";

/** One reader for the whole pile, and twenty readers with a slice each, at the same speed. */
export function ManyFigure({ children }: Caption) {
  const blocks = 60;
  const readers = 20;
  const left = 20;
  const cell = 600 / blocks;
  const row = (y: number, id: string, done: (i: number) => boolean, heads: number[]) => (
    <g id={id}>
      {Array.from({ length: blocks }, (_, i) => (
        <rect
          key={i}
          x={n(left + i * cell + 1)}
          y={y}
          width={cell - 2}
          height={30}
          style={{ fillOpacity: done(i) ? 1 : 0.13 }}
        />
      ))}
      <g className="second">
        {heads.map((head, i) => (
          <circle key={i} cx={n(left + head * cell)} cy={y + 44} r={4} />
        ))}
      </g>
    </g>
  );
  return (
    <Moving
      label="Two copies of a long bar. One reader has barely started on the first when twenty readers have finished the second"
      size={[WIDTH, 170]}
      from={2.2}
      draw={(t) => {
        const read = Math.max(0, (t % 9) - 0.6) * 1.1;
        const slice = blocks / readers;
        const share = Math.min(slice, read);
        return (
          <>
            {row(14, "part-one", (i) => i + 0.5 < read, [Math.min(blocks, read)])}
            {row(
              104,
              "part-many",
              (i) => (i % slice) + 0.5 < share,
              Array.from({ length: readers }, (_, i) => i * slice + share),
            )}
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

const splits = ["abca", "bcab", "aacb"];

/** Letters leave three machines and meet their own kind on three others, where they are counted. */
export function ShuffleFigure({ children }: Caption) {
  const words = splits.flatMap((split, machine) =>
    [...split].map((word, i) => ({ word, machine, i })),
  );
  const machineY = (i: number) => 40 + i * 70;
  return (
    <Moving
      label="Letters start mixed on three machines, travel so that equal letters meet, and are counted"
      size={[WIDTH, 216]}
      from={3.1}
      draw={(t) => {
        const at = t % 9;
        const back = 1 - between(at, 8.3, 8.9);
        return (
          <>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect
                  className="faint"
                  x={4}
                  y={machineY(i) - 26}
                  width={172}
                  height={52}
                  rx={5}
                  data-part="part-map-side"
                />
                <rect
                  className="faint"
                  x={390}
                  y={machineY(i) - 26}
                  width={172}
                  height={52}
                  rx={5}
                  data-part="part-reduce"
                />
              </g>
            ))}
            <g id="part-shuffle">
              {[0, 1, 2].flatMap((a) =>
                [0, 1, 2].map((b) => (
                  <path
                    key={`${a}${b}`}
                    className="faint"
                    d={`M180 ${machineY(a)}L386 ${machineY(b)}`}
                  />
                )),
              )}
            </g>
            {words.map(({ word, machine, i }) => {
              const to = word.charCodeAt(0) - 97;
              const place = words.filter(
                (o) =>
                  o.word === word && (o.machine < machine || (o.machine === machine && o.i < i)),
              ).length;
              const go = between(
                at,
                1 + i * 0.35 + machine * 0.12,
                2.6 + i * 0.35 + machine * 0.12,
              );
              const [x, y] = along(
                [
                  [30 + i * 40, machineY(machine)],
                  [180, machineY(machine)],
                  [386, machineY(to)],
                  [410 + place * 32, machineY(to)],
                ],
                go,
              );
              return (
                <text
                  key={`${machine}${i}`}
                  className={go > 0 && go < 1 ? "second" : undefined}
                  x={n(x)}
                  y={n(y + 5)}
                  textAnchor="middle"
                  style={{ fillOpacity: n(back) }}
                >
                  {word}
                </text>
              );
            })}
            <g data-part="part-reduce" className="second">
              {["a", "b", "c"].map((word, i) => (
                <text
                  key={word}
                  x={606}
                  y={machineY(i) + 5}
                  textAnchor="middle"
                  style={{ fillOpacity: n(between(at, 4.6 + i * 0.3, 5.1 + i * 0.3) * back) }}
                >
                  {words.filter((o) => o.word === word).length}
                </text>
              ))}
            </g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** A machine dies and its map work, done or not, is made again on the others. */
export function FailureFigure({ children }: Caption) {
  const y = (i: number) => 30 + i * 46;
  const x = (i: number) => 130 + i * 58;
  const dead = 1;
  return (
    <Moving
      label="Four machines fill up with finished pieces. One stops, and its pieces are made again on the other three"
      size={[WIDTH, 204]}
      from={5.4}
      draw={(t) => {
        const at = t % 10;
        const down = between(at, 3, 3.4);
        const end = 1 - between(at, 9.3, 9.9);
        return Array.from({ length: 4 }, (_, i) => {
          const broken = i === dead;
          return (
            <g key={i} id={broken ? "part-dead" : undefined}>
              <text
                x={0}
                y={y(i) + 5}
                style={{ fillOpacity: broken ? n(1 - 0.65 * down * end) : 1 }}
              >
                machine
              </text>
              <path className="faint" d={`M${x(0) - 24} ${y(i)}H${WIDTH - 10}`} />
              {Array.from({ length: 3 }, (_, k) => {
                const made = between(at, 0.4 + k * 0.9 + i * 0.13, 0.9 + k * 0.9 + i * 0.13);
                return (
                  <rect
                    key={k}
                    x={x(k) - 13}
                    y={y(i) - 13}
                    width={26}
                    height={26}
                    rx={3}
                    style={{ fillOpacity: n(made * end * (broken ? 1 - 0.88 * down : 1)) }}
                  />
                );
              })}
              {broken && (
                <path
                  className="line second"
                  d={`M${x(3) - 9} ${y(i) - 9}l18 18m0-18l-18 18`}
                  style={{ strokeOpacity: n(down * end) }}
                />
              )}
              {!broken && (
                <g data-part="part-redo" className="second">
                  {(() => {
                    const k = i > dead ? i - 1 : i;
                    const go = between(at, 4 + k * 0.5, 5.6 + k * 0.5);
                    return (
                      <rect
                        x={n(x(k) + (x(4) - x(k)) * go - 13)}
                        y={n(y(dead) + (y(i) - y(dead)) * go - 13)}
                        width={26}
                        height={26}
                        rx={3}
                        style={{ fillOpacity: n(between(go, 0, 0.15) * end) }}
                      />
                    );
                  })()}
                </g>
              )}
            </g>
          );
        });
      }}
    >
      {children}
    </Moving>
  );
}

const columns = [60, 180, 300, 440, 560];
const rows = 4;
const sliceY = (i: number) => 52 + i * 42;

function Slices({ fill }: { fill: (column: number, row: number) => number }) {
  return columns.flatMap((x, c) =>
    Array.from({ length: rows }, (_, r) => (
      <g key={`${c}${r}`}>
        <rect
          className="faint"
          x={x - 13}
          y={sliceY(r) - 13}
          width={26}
          height={26}
          rx={3}
          style={{ fill: "#fff" }}
        />
        <rect
          x={x - 13}
          y={sliceY(r) - 13}
          width={26}
          height={26}
          rx={3}
          style={{ fillOpacity: n(fill(c, r)) }}
        />
      </g>
    )),
  );
}

const straight = (c: number, r: number) => `M${columns[c]} ${sliceY(r)}H${columns[c + 1]}`;

/** Slices run straight through until a step needs all of them. */
export function StagesFigure({ children }: Caption) {
  const speeds = [1, 0.82, 1.2, 0.62];
  return (
    <Moving
      label="Four rows of squares fill from left to right at their own pace, wait for the slowest at the middle, then mix and go on"
      size={[WIDTH, 208]}
      from={3}
      draw={(t) => {
        const at = t % 9;
        const end = 1 - between(at, 8.3, 8.9);
        const first = (r: number) => at * speeds[r] - 0.4;
        const mix = between(at, 4.4, 5.4);
        const fill = (c: number, r: number) =>
          end *
          (c < 3
            ? clamp(first(r) - c * 0.8)
            : c === 3
              ? between(at, 5.2, 5.8)
              : clamp((at - 6.1) * speeds[r]));
        return (
          <>
            <text x={180} y={18} textAnchor="middle">
              stage 1
            </text>
            <text x={500} y={18} textAnchor="middle">
              stage 2
            </text>
            <g id="part-narrow">
              {[0, 1, 3].flatMap((c) =>
                Array.from({ length: rows }, (_, r) => (
                  <path key={`${c}${r}`} className="line" d={straight(c, r)} />
                )),
              )}
            </g>
            <g id="part-wide" className="second">
              {Array.from({ length: rows * rows }, (_, i) => {
                const a = Math.floor(i / rows);
                const b = i % rows;
                return (
                  <path
                    key={i}
                    className="line"
                    d={`M${columns[2]} ${sliceY(a)}L${columns[3]} ${sliceY(b)}`}
                    style={{ strokeOpacity: n(0.2 + 0.8 * near(mix - 0.5, 0.5)) }}
                  />
                );
              })}
            </g>
            <Slices fill={fill} />
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** One slice is lost. Only the steps that made it are run again. */
export function LineageFigure({ children }: Caption) {
  const lost = 2;
  return (
    <Moving
      label="One square goes empty, and only the row of steps behind it runs again to fill it"
      size={[WIDTH, 190]}
      from={3.6}
      draw={(t) => {
        const at = t % 8;
        const gone = between(at, 1.4, 1.8) * (1 - between(at, 5, 5.4));
        const run = clamp((at - 2.6) / 2.4);
        const working = between(at, 2.3, 2.6) * (1 - between(at, 5.4, 6));
        return (
          <g transform="translate(0 -20)">
            {[0, 1].flatMap((c) =>
              Array.from({ length: rows }, (_, r) => (
                <path key={`${c}${r}`} className="faint" d={straight(c, r)} />
              )),
            )}
            <g id="part-steps" className="second">
              <path
                className="line"
                d={`M${columns[0]} ${sliceY(lost)}H${n(columns[0] + (columns[2] - columns[0]) * ease(run))}`}
                style={{ strokeOpacity: n(working) }}
              />
            </g>
            {[0, 1, 2].flatMap((c) =>
              Array.from({ length: rows }, (_, r) => {
                const it = c === 2 && r === lost;
                return (
                  <g
                    key={`${c}${r}`}
                    id={it ? "part-lost" : undefined}
                    className={it ? "second" : undefined}
                  >
                    <rect
                      className="faint"
                      x={columns[c] - 13}
                      y={sliceY(r) - 13}
                      width={26}
                      height={26}
                      rx={3}
                      style={{ fill: "#fff" }}
                    />
                    <rect
                      x={columns[c] - 13}
                      y={sliceY(r) - 13}
                      width={26}
                      height={26}
                      rx={3}
                      style={{ fillOpacity: n(it ? 1 - gone : c === 2 ? 1 : 0.16) }}
                    />
                  </g>
                );
              }),
            )}
            <circle
              className="second"
              cx={n(columns[0] + (columns[2] - columns[0]) * ease(run))}
              cy={sliceY(lost)}
              r={6}
              style={{ fillOpacity: n(working) }}
            />
            <text
              x={360}
              y={sliceY(lost) + 5}
              className="second"
              style={{ fillOpacity: n(working) }}
            >
              made again
            </text>
          </g>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** Two streams carry a marker each. The one that gets there first waits for the other. */
export function BarrierFigure({ children }: Caption) {
  const operator = 370;
  const speed = 62;
  const gap = 36;
  const cycle = 11;
  const lanes = [
    { y: 52, marker: 170, shift: 10 },
    { y: 128, marker: 40, shift: 26 },
  ];
  const middle = 90;
  const arrive = lanes.map((lane) => (operator - lane.marker) / speed);
  const [first, second] = arrive;
  const saved = second + 0.9;
  /** How far a lane has moved: the early one stands still until the late marker arrives. */
  const moved = (lane: number, t: number) =>
    lane === 0 && t > first ? first * speed + Math.max(0, t - second) * speed : t * speed;
  const start = (lane: number, i: number) => lanes[lane].marker + lanes[lane].shift - 18 + i * gap;
  const passes = (lane: number, i: number) => {
    const need = operator - start(lane, i);
    const free = need / speed;
    return lane === 0 && free > first ? free + (second - first) : free;
  };
  const items = [0, 1].flatMap((lane) =>
    Array.from({ length: 26 }, (_, k) => ({ lane, i: k - 18 })).filter(
      ({ lane: l, i }) => start(l, i) < operator,
    ),
  );
  return (
    <Moving
      label="Two rows of dots flow into one box, each with a marker line in it. The row whose marker comes first stops until the other marker arrives, then the box saves its count"
      size={[WIDTH, 214]}
      from={4.4}
      draw={(t) => {
        const at = t % cycle;
        const show = between(at, 0, 0.5) * (1 - between(at, cycle - 0.7, cycle - 0.1));
        const count = items.filter(({ lane, i }) => passes(lane, i) <= at).length;
        const before = items.filter(({ lane, i }) => passes(lane, i) <= second).length;
        const drop = between(at, second + 0.1, saved);
        const waiting = at > first && at < second;
        return (
          <>
            {lanes.map((lane) => (
              <path
                key={lane.y}
                className="faint"
                d={`M0 ${lane.y}H${operator - 60}L${operator} ${middle}`}
              />
            ))}
            <path className="faint" d={`M${operator} ${middle}H${WIDTH}`} />
            <g style={{ opacity: n(show) }}>
              <g id="part-records">
                {items.map(({ lane, i }) => {
                  const x = start(lane, i) + moved(lane, at);
                  const out = at - passes(lane, i);
                  if (out > 0) return null;
                  if (x < 0) return null;
                  const bend = between(x, operator - 60, operator);
                  return (
                    <circle
                      key={`${lane}${i}`}
                      cx={n(x)}
                      cy={n(lanes[lane].y + (middle - lanes[lane].y) * bend)}
                      r={4.5}
                    />
                  );
                })}
              </g>
              <g id="part-barrier" className="second">
                {lanes.map((lane, i) => {
                  if (at >= second) return null;
                  // The early marker stops at the box's door.
                  const x = Math.min(operator - 30, lane.marker + moved(i, at));
                  const y = lane.y + (middle - lane.y) * between(x, operator - 60, operator);
                  return <path key={i} className="line" d={`M${n(x)} ${n(y - 15)}v30`} />;
                })}
                {at > second && (
                  <path
                    className="line"
                    d={`M${n(Math.min(WIDTH, operator + (at - second) * speed))} ${middle - 15}v30`}
                  />
                )}
              </g>
              <text
                id="part-waits"
                className="second"
                x={operator - 74}
                y={24}
                textAnchor="end"
                style={{ fillOpacity: waiting ? 1 : 0 }}
              >
                waits
              </text>
              <g>
                <rect
                  className="line"
                  x={operator - 27}
                  y={middle - 24}
                  width={54}
                  height={48}
                  rx={5}
                  style={{ fill: "#fff" }}
                />
                <text x={operator} y={middle + 6} textAnchor="middle">
                  {count}
                </text>
              </g>
              <g id="part-saved" className="second">
                <path
                  className="dotted"
                  d={`M${operator} ${middle + 28}V176`}
                  style={{ stroke: "currentColor" }}
                />
                <text
                  x={operator}
                  y={n(middle + 6 + 104 * drop)}
                  textAnchor="middle"
                  style={{ fillOpacity: at > second + 0.1 ? 1 : 0 }}
                >
                  {before}
                </text>
                <text x={operator + 34} y={200} style={{ fillOpacity: n(drop) }}>
                  saved
                </text>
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
