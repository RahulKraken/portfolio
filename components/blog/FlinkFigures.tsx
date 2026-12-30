"use client";

import {
  along,
  bend,
  between,
  clamp,
  n,
  on,
  path,
  steps,
  trace,
  type Bend,
  type Caption,
  type Point,
} from "./draw";
import { Drawing, Symbol } from "./Drawing";
import { Moving } from "./Moving";

/* Orange is what comes late or marks a place in the stream, blue is the number that is kept, red is
   a machine that dies. */

/** When an event happened and how long it was on its way, in seconds. Only the ones held up. */
const heldUp: Point[] = [
  [2.1, 5.2],
  [4.2, 2.1],
  [6.6, 10.9],
  [8.4, 2.1],
  [9.6, 8.1],
  [11.8, 14],
  [14.6, 3.1],
  [17.1, 2],
  [21.1, 5.7],
  [23.4, 12.1],
  [25.1, 1.8],
  [28.4, 4],
  [31.2, 7.3],
  [34.2, 13.3],
  [36.7, 10],
  [38.9, 1.4],
  [42.2, 13.5],
  [44.7, 6.2],
  [50.4, 4.1],
  [52.3, 2.4],
];

/** Every event as an arc from the moment it happened to the moment it arrived. */
export function Late() {
  return (
    <Drawing
      label="A time axis with hundreds of points on it, cut into pieces of ten seconds. Thin arcs lead from some points to a later place on the axis. The orange ones end in another piece than the one they began in. One of them is marked, from the moment it happened to the moment it arrived"
      size={[760, 300]}
      narrow={[340, 330]}
      draw={(narrow) => {
        const [left, right, ground] = narrow ? [10, 330, 262] : [40, 720, 236];
        const last = narrow ? 30 : 60;
        const x = (t: number) => left + ((right - left) * t) / last;
        const arc = ([t, late]: Point) => {
          const [from, to] = [x(t), x(t + late)];
          const high = Math.min(narrow ? 228 : 214, (to - from) * 1.12);
          return `M${n(from)} ${ground}C${n(from)} ${n(ground - high * 1.33)} ${n(to)} ${n(ground - high * 1.33)} ${n(to)} ${ground}`;
        };
        const seen = heldUp.filter(([t, late]) => t + late < last - 0.3);
        const moved = ([t, late]: Point) => Math.floor(t / 10) !== Math.floor((t + late) / 10);
        const marked = heldUp[5];
        const others = seen.filter((one) => one !== marked);
        const [from, to] = [x(marked[0]), x(marked[0] + marked[1])];
        return (
          <>
            {steps(0, last, last / 10 + 1).map((t) => (
              <path key={t} className="axis" d={`M${n(x(t))} ${ground - 7}v14`} />
            ))}
            <path className="axis" d={`M${left} ${ground}H${right}`} />
            {steps(0, last, narrow ? 76 : 151).map((t) => (
              <circle key={t} cx={n(x(t))} cy={ground} r={0.9} />
            ))}
            {others.map((one) => (
              <g key={one[0]} className={moved(one) ? "orange" : undefined}>
                <path className={moved(one) ? "thin followed" : "thin"} d={arc(one)} />
                <circle cx={n(x(one[0]))} cy={ground} r={2.2} />
                <circle cx={n(x(one[0] + one[1]))} cy={ground} r={2.2} />
              </g>
            ))}
            <g className="orange">
              <path className="line" d={arc(marked)} />
              <circle className="cut" cx={n(from)} cy={ground} r={6} />
              <circle className="cut" cx={n(to)} cy={ground} r={6} />
            </g>
            <text className="note strong halo" x={n(from)} y={ground + 27} textAnchor="middle">
              happened
            </text>
            <text className="note strong halo" x={n(to)} y={ground + 27} textAnchor="middle">
              arrived
            </text>
            {(narrow ? [0, 20] : [0, 20, 30, 40, 50]).map((t) =>
              Math.abs(x(t) - to) < 70 || Math.abs(x(t) - from) < 60 ? null : (
                <text
                  key={t}
                  className="note"
                  x={n(x(t))}
                  y={ground + 27}
                  textAnchor={t ? "middle" : "start"}
                >
                  {t ? t : "0 s"}
                </text>
              ),
            )}
            <Symbol x={right} y={ground + 27} end="end" className="soft">
              t
            </Symbol>
          </>
        );
      }}
    />
  );
}

/** Seconds waited, and events lost out of 100,000, measured with Flink 2.4. */
export function HowLong({ children }: Caption) {
  const measured: Point[] = [
    [0, 1867],
    [1, 1184],
    [5, 673],
    [15, 0],
  ];
  return (
    <Drawing
      label="A curve of events lost against seconds waited: 1,867 without waiting, 1,184 after one second, 673 after five, and none after fifteen"
      size={[640, 252]}
      narrow={[350, 252]}
      draw={(narrow) => {
        const [left, right, top, base] = [10, narrow ? 334 : 616, 24, 212];
        const x = (wait: number) => left + ((right - left) * wait) / 15;
        const y = (lost: number) => base - ((base - top) * lost) / 1867;
        return (
          <>
            <path
              className="axis"
              d={`M${left} ${base}H${right + 8}M${left} ${base}V${top - 14}`}
            />
            {measured.slice(0, 3).map(([wait, lost]) => (
              <path key={wait} className="dashed" d={`M${n(x(wait))} ${n(y(lost) + 8)}V${base}`} />
            ))}
            <g className="orange">
              <path
                className="line"
                d={trace(measured.map(([wait, lost]) => [x(wait), y(lost)]))}
              />
              {measured.map(([wait, lost]) => (
                <g key={wait}>
                  <circle className="cut" cx={n(x(wait))} cy={n(y(lost))} r={6} />
                  <text
                    className="note strong"
                    x={n(x(wait) + (wait === 15 ? 0 : 14))}
                    y={n(y(lost) - (wait === 15 ? 14 : 4))}
                    textAnchor={wait === 15 ? "end" : "start"}
                  >
                    {lost ? lost.toLocaleString("en-GB") : "none lost"}
                  </text>
                </g>
              ))}
            </g>
            {[0, 1, 5, 10, 15].map((wait) => (
              <text
                key={wait}
                className="note"
                x={n(x(wait))}
                y={base + 24}
                textAnchor={wait === 0 ? "start" : wait === 15 ? "end" : "middle"}
              >
                {wait === 15 ? "15 s" : wait}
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

/** The bigger of the two, without a corner where they cross. */
const bigger = (a: number, b: number) => (a + b + Math.sqrt((a - b) ** 2 + 30)) / 2;

/** Two streams, a barrier in each, and the counter that waits for both. */
export function Barriers({ children }: Caption) {
  const speed = 92;
  // Seconds at which each barrier reaches the counter, and the events between them.
  const [early, late] = [2.3, 5.1];
  const every = 0.46;
  const go = late + 0.7;
  return (
    <Moving
      label="Two lines of small points flow into one point, the counter. In the upper line a short orange mark arrives first, and the points behind it stop and queue. The lower line goes on until its mark arrives too. Then the number is saved, one mark leaves on the other side, and the upper line moves again"
      size={[640, 232]}
      narrow={[350, 232]}
      once={7.3}
      draw={(t, narrow) => {
        const [start, meet, end] = narrow ? [6, 214, 344] : [6, 396, 634];
        const middle = 92;
        const side = (y: number): Bend => bend([start, y], [meet, middle], false, 0.62);
        const [upper, lower] = [side(28), side(156)];
        const ways = [upper, lower].map((curve) =>
          steps(0, 1, 60).map((share) => on(curve, share)),
        );
        const long = ways[0]
          .slice(1)
          .reduce(
            (sum, [px, py], i) => sum + Math.hypot(px - ways[0][i][0], py - ways[0][i][1]),
            0,
          );
        /** Where something is that would reach the counter at `when` if nothing held it up. */
        const share = (away: number) => 1 - away / long;
        const free = (when: number) => (when - t) * speed;
        // Behind the early barrier everything stops, one place after the other.
        const queue = (place: number) =>
          bigger(
            free(early + place * every),
            16 + place * 15 - Math.max(0, t - go) * speed * between(t, go, go + 0.6),
          );
        const spots = (way: Point[], away: number[]) =>
          away
            .filter((d) => d > 5 && d < long)
            .map((d) => ({ at: along(way, share(d)), seen: clamp((long - d) / 26) }));
        const before = (when: number) =>
          Array.from({ length: 22 }, (_, k) => when - (k + 0.5) * every).filter((one) => one > 0.2);
        const behind = Array.from({ length: 24 }, (_, k) => k + 1);
        const above = before(early).map(free);
        const below = before(late).map(free);
        const waiting = behind.map((k) => [
          queue(k),
          bigger(
            free(late + k * every),
            16 + k * 15 - Math.max(0, t - go) * speed * between(t, go, go + 0.6),
          ),
        ]);
        const top = [...above, ...waiting.map(([one]) => one)];
        const bottom = [...below, ...waiting.map(([, one]) => one)];
        const total = [...top, ...bottom].filter((away) => away <= 5).length;
        const saved = between(t, late + 0.05, late + 0.75);
        const mark = (way: Point[], away: number) => {
          if (away >= long || away < 3) return null;
          const at = share(away);
          const [a, b] = [along(way, clamp(at - 0.01)), along(way, clamp(at + 0.01))];
          const size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          const [ux, uy] = [(b[0] - a[0]) / size, (b[1] - a[1]) / size];
          const [mx, my] = along(way, at);
          return (
            <path
              className="line strong-line"
              d={`M${n(mx - uy * 13)} ${n(my + ux * 13)}L${n(mx + uy * 13)} ${n(my - ux * 13)}`}
              style={{ strokeOpacity: n(clamp((long - away) / 26)) }}
            />
          );
        };
        const held = 1 - between(t, late, late + 0.5);
        const out = meet + 12 + Math.max(0, t - go + 0.2) * speed * between(t, go - 0.2, go + 0.4);
        const drop = bend([meet, middle + 12], [meet + 28, 196], true, 0.6);
        const [sx, sy] = on(drop, saved);
        return (
          <>
            <path className="faint" d={path(upper) + path(lower) + `M${meet} ${middle}H${end}`} />
            {[...spots(ways[0], top), ...spots(ways[1], bottom)].map(({ at, seen }, i) => (
              <circle key={i} cx={n(at[0])} cy={n(at[1])} r={3} style={{ fillOpacity: n(seen) }} />
            ))}
            <g className="orange">
              <g style={{ opacity: n(held) }}>
                {mark(ways[0], bigger(free(early), 15))}
                {mark(ways[1], bigger(free(late), 15))}
              </g>
              {t > go - 0.2 && out < end && (
                <path
                  className="line strong-line"
                  d={`M${n(out)} ${middle - 13}V${middle + 13}`}
                  style={{ strokeOpacity: n(clamp((end - out) / 40)) }}
                />
              )}
            </g>
            <path className="dashed" d={`M${meet - 60} 196H${narrow ? 344 : meet + 150}`} />
            <g className="blue">
              <circle className="cut" cx={meet} cy={middle} r={9} />
              <text className="word strong" x={meet} y={middle - 20} textAnchor="middle">
                {total}
              </text>
              <g style={{ opacity: n(between(t, late, late + 0.3)) }}>
                <circle className="cut" cx={n(sx)} cy={n(sy)} r={6} />
                <text
                  className="note strong"
                  x={n(sx + 14)}
                  y={n(sy + 20)}
                  style={{ fillOpacity: n(saved) }}
                >
                  saved: {above.length + below.length}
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

/** Seconds of the real run: each of the four sources goes back to 29.77 and catches up. */
const sources: Point[] = [
  [36.33, 36.61],
  [36.34, 36.65],
  [37.11, 37.19],
  [37.12, 37.19],
];

export function GoesBack({ children }: Caption) {
  return (
    <Drawing
      label="The place in the stream against the time on the wall. The line climbs evenly until 34 seconds, where a machine is killed. After a gap of two to three seconds it starts again lower down, at the last saved place, 29.8 seconds, climbs almost straight up to where it would have been, and goes on evenly"
      size={[640, 292]}
      narrow={[350, 292]}
      draw={(narrow) => {
        const [left, right, top, base] = [10, narrow ? 336 : 620, 16, 252];
        const [from, to] = [27, 42];
        const x = (at: number) => left + ((right - left) * (at - from)) / (to - from);
        const y = (at: number) => base - ((base - top) * (at - from)) / (to - from);
        const [saved, killed] = [29.77, 34.05];
        const front = 37.19;
        return (
          <>
            <path className="axis" d={`M${left} ${base}H${right}M${left} ${base}V${top}`} />
            <path
              className="dashed"
              d={trace([
                [x(killed), y(killed)],
                [x(front), y(front)],
              ])}
            />
            <path className="dashed" d={`M${n(x(saved))} ${n(y(saved))}H${n(x(37.1))}`} />
            <path
              className="line"
              d={trace([
                [x(from), y(from)],
                [x(killed), y(killed)],
              ])}
            />
            <path
              className="line"
              d={trace([
                [x(front), y(front)],
                [x(to), y(to)],
              ])}
            />
            {sources.map(([back, caught]) => (
              <g key={back} className="orange">
                <path
                  className="line"
                  d={trace([
                    [x(back), y(saved)],
                    [x(caught), y(caught)],
                    [x(front), y(front)],
                  ])}
                />
              </g>
            ))}
            <g className="blue">
              <circle className="cut" cx={n(x(saved))} cy={n(y(saved))} r={6.5} />
              <text className="note strong" x={n(x(saved) + 12)} y={n(y(saved) + 22)}>
                saved
              </text>
            </g>
            <g className="red">
              <circle className="cut" cx={n(x(killed))} cy={n(y(killed))} r={6.5} />
              <text
                className="note strong"
                x={n(x(killed) - 14)}
                y={n(y(killed) - 6)}
                textAnchor="end"
              >
                killed
              </text>
            </g>
            <g className="orange">
              <text className="note strong" x={n(x(37.4))} y={n(y(32.6))}>
                again
              </text>
            </g>
            {[30, 35, 40].map((at) => (
              <text key={at} className="note" x={n(x(at))} y={base + 24} textAnchor="middle">
                {at === 40 ? "40 s" : at}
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
