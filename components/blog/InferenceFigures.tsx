"use client";

import { between, clamp, n, near, WIDTH, type Caption } from "./draw";
import { Moving } from "./Moving";

const given = ["why", "some", "sound"];
const steps = [
  { next: "good", others: ["bad", "like"], scores: [0.62, 0.21, 0.09] },
  { next: "some", others: ["and", "to"], scores: [0.48, 0.3, 0.12] },
  { next: "don't", others: ["bad", "do"], scores: [0.7, 0.14, 0.08] },
];

/** One word at a time: score, pick, add, and read it all again. */
export function NextWordFigure({ children }: Caption) {
  const beat = 3.2;
  const x = (i: number) => 4 + i * 92;
  return (
    <Moving
      label="A row of words grows by one. Each time a few candidates get bars of different length and the longest is added to the row"
      size={[WIDTH, 210]}
      from={1.8}
      draw={(t) => {
        const at = t % (beat * steps.length + 1.6);
        const step = Math.min(steps.length - 1, Math.floor(at / beat));
        const inside = (at - step * beat) / beat;
        const finished = at >= beat * steps.length;
        const words = [...given, ...steps.slice(0, step).map((s) => s.next)];
        const { next, others, scores } = steps[step];
        const grow = between(inside, 0.22, 0.45);
        const go = between(inside, 0.6, 0.88);
        const read = clamp(inside / 0.2) * words.length;
        const target = x(words.length);
        return (
          <>
            <g id="part-so-far">
              {words.map((word, i) => (
                <g key={i}>
                  <text x={x(i)} y={30}>
                    {word}
                  </text>
                  <path
                    className="line second"
                    d={`M${x(i)} 42h76`}
                    style={{ strokeOpacity: read > i && inside < 0.6 ? 1 : 0 }}
                  />
                </g>
              ))}
            </g>
            <g id="part-scores">
              {[next, ...others].map((word, i) => {
                const y = 96 + i * 42;
                const chosen = i === 0;
                const fade = finished ? 0 : 1 - between(inside, 0.9, 1);
                return (
                  <g key={word} className={chosen ? "second" : undefined}>
                    <rect
                      x={330}
                      y={y - 12}
                      width={n(280 * scores[i] * grow)}
                      height={14}
                      rx={2}
                      style={{ fillOpacity: n((chosen ? 1 : 0.25) * fade) }}
                    />
                    <text
                      x={n(chosen ? 240 + (target - 240) * go : 240)}
                      y={n(chosen ? y + (30 - y) * go : y)}
                      style={{
                        fillOpacity: n(finished && !chosen ? 0 : grow * (chosen ? 1 : 1 - go)),
                      }}
                    >
                      {word}
                    </text>
                  </g>
                );
              })}
            </g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

const side = 9;

/** The numbers inside move while it learns, then stay put while questions run through them. */
export function WeightsFigure({ children }: Caption) {
  const left = 250;
  const top = 14;
  const cell = 16;
  return (
    <Moving
      label="A grid of squares flickers and settles. After that it stays the same while dots pass through it one after another"
      size={[WIDTH, 196]}
      from={6}
      draw={(t) => {
        const at = t % 12;
        const learning = 1 - between(at, 2.2, 3.2);
        const middle = top + (side * cell) / 2;
        const asked = at < 3.6 ? 0 : at - 3.6;
        const sent = Math.floor(asked / 0.9) + 1;
        const end = 1 - between(at, 11.2, 11.8);
        return (
          <>
            <g id="part-weights">
              {Array.from({ length: side * side }, (_, i) => {
                const settled = 0.12 + 0.75 * (0.5 + 0.5 * Math.sin(i * 12.9898));
                const loose = 0.12 + 0.75 * (0.5 + 0.5 * Math.sin(i * 7.13 + at * (3 + (i % 5))));
                return (
                  <rect
                    key={i}
                    x={left + (i % side) * cell}
                    y={top + Math.floor(i / side) * cell}
                    width={cell - 2}
                    height={cell - 2}
                    rx={1.5}
                    style={{ fillOpacity: n(settled + (loose - settled) * learning) }}
                  />
                );
              })}
            </g>
            <text x={left + (side * cell) / 2} y={182} textAnchor="middle">
              {learning > 0.5 ? "training" : "inference"}
            </text>
            <g id="part-questions" className="second">
              <path
                className="faint"
                d={`M0 ${middle}H${left - 10}M${left + side * cell + 8} ${middle}H${WIDTH}`}
              />
              {at > 3.6 &&
                Array.from({ length: sent }, (_, i) => {
                  const x = (asked - i * 0.9) * 170;
                  const inside = x > left - 6 && x < left + side * cell + 4;
                  return x < WIDTH && !inside ? (
                    <circle
                      key={i}
                      cx={n(x)}
                      cy={middle}
                      r={5.5}
                      style={{ fillOpacity: n(end * (1 - between(x, WIDTH - 40, WIDTH))) }}
                    />
                  ) : null;
                })}
            </g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** Working every earlier word out again at each step, against keeping it. */
export function CacheFigure({ children }: Caption) {
  const words = 10;
  const cell = 19;
  const beat = 0.8;
  const top = 6;
  return (
    <Moving
      label="Two staircases of squares. On the left every square of each row is worked out, on the right only the last one"
      size={[WIDTH, 236]}
      from={beat * 7.5}
      draw={(t) => {
        const now = (t / beat) % (words + 3);
        const row = Math.min(words, Math.floor(now) + 1);
        const total = [(row * (row + 1)) / 2, row];
        return [0, 1].map((kept) => {
          const left = 40 + kept * 330;
          return (
            <g key={kept} id={kept ? "part-kept" : "part-again"}>
              {Array.from({ length: row }, (_, r) =>
                Array.from({ length: r + 1 }, (_, c) => {
                  const fresh = !kept || c === r;
                  const lit = r === row - 1 ? clamp((now - r) * 1.6 * (r + 1) - (kept ? 0 : c)) : 1;
                  return (
                    <rect
                      key={`${r}-${c}`}
                      className={fresh ? "second" : undefined}
                      x={left + c * cell}
                      y={top + r * cell}
                      width={cell - 3}
                      height={cell - 3}
                      rx={2}
                      style={{ fillOpacity: n(fresh ? lit : 0.14) }}
                    />
                  );
                }),
              )}
              <text x={left} y={226}>
                {total[kept]} worked out
              </text>
            </g>
          );
        });
      }}
    >
      {children}
    </Moving>
  );
}

/** The slow trip from memory is the same whether one request rides on it or eight. */
export function BatchFigure({ children }: Caption) {
  const beat = 2.6;
  const memory = 120;
  const chip = 420;
  return (
    <Moving
      label="A large block travels slowly from memory to the chip again and again. In the first row each trip makes one dot, in the second eight"
      size={[WIDTH, 216]}
      from={beat * 2.7}
      draw={(t) => {
        const cycle = beat * 6;
        const at = t % cycle;
        const trips = Math.floor(at / beat);
        const inside = (at % beat) / beat;
        const x = memory + (chip - 74 - memory) * between(inside, 0.05, 0.75);
        const made = trips + (inside > 0.8 ? 1 : 0);
        return (
          <>
            <text x={0} y={18}>
              memory
            </text>
            <text x={chip} y={18}>
              chip
            </text>
            {[1, 8].map((size, row) => {
              const y = 72 + row * 96;
              return (
                <g key={size} id={row ? "part-batch" : "part-single"}>
                  <path className="faint" d={`M${memory - 60} ${y}H${chip}`} />
                  <g data-part="part-load">
                    <rect
                      x={n(x)}
                      y={y - 17}
                      width={64}
                      height={34}
                      rx={3}
                      style={{ fillOpacity: n(1 - between(inside, 0.76, 0.86)) }}
                    />
                    <rect className="line" x={chip} y={y - 24} width={40} height={48} rx={4} />
                  </g>
                  <g className="second">
                    {Array.from({ length: made }, (_, k) =>
                      Array.from({ length: size }, (_, i) => (
                        <circle
                          key={`${k}-${i}`}
                          cx={490 + k * 26}
                          cy={n(size === 1 ? y : y - 38.5 + i * 11)}
                          r={4}
                          style={{
                            fillOpacity: k === trips ? n(0.4 + 0.6 * near(inside - 1, 0.2)) : 1,
                          }}
                        />
                      )),
                    )}
                  </g>
                </g>
              );
            })}
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}
