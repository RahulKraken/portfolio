"use client";

import { bend, n, path, steps, trace, type Caption, type Point } from "./draw";
import { Drawing } from "./Drawing";

/* Red is what was lost, orange is what is made again, blue is what was kept in memory. */

/** How many pieces were made again before round 5 could go on: of the text, then of four rounds. */
const again = [15, 4, 4, 5, 4];

/** Six columns of pieces, each made from the one before it, and the few that had to be made again. */
export function Recipe() {
  return (
    <Drawing
      label="Six columns of points. The first has 64, the pieces of text, and the others 16 each, one column for a round. Thin curves join every point to every point in the next column. A few points in the first five columns are orange, and orange curves lead from them, column by column, to the last"
      size={[760, 300]}
      narrow={[340, 330]}
      draw={(narrow) => {
        const [left, right] = narrow ? [14, 326] : [40, 720];
        const [top, low] = narrow ? [8, 282] : [10, 252];
        const x = (column: number) => left + ((right - left) * column) / 5;
        const count = (column: number) => (column ? 16 : 64);
        const y = (column: number, i: number) => top + ((low - top) * (i + 0.5)) / count(column);
        // One worker had every fourth piece.
        const lost = (column: number) =>
          Array.from({ length: again[column] }, (_, k) =>
            column === 3 && k === 4 ? 15 : k * 4 + (column ? [0, 1, 2, 1, 2][column] : 1),
          );
        // Whole numbers keep two thousand curves short.
        const thin = (column: number, i: number, j: number) => {
          const [a, b] = [x(column), x(column + 1)].map(Math.round);
          const [from, to] = [y(column, i), y(column + 1, j)].map((v) => Math.round(v * 10) / 10);
          const middle = Math.round((a + b) / 2);
          return `M${a} ${from}C${middle} ${from} ${middle} ${to} ${b} ${to}`;
        };
        const all = (many: number) => Array.from({ length: many }, (_, i) => i);
        return (
          <>
            {all(5).map((column) => (
              <path
                key={column}
                className="weave"
                d={all(count(column))
                  .flatMap((i) => all(16).map((j) => thin(column, i, j)))
                  .join("")}
              />
            ))}
            {all(6).map((column) =>
              all(count(column)).map((i) => (
                <circle
                  key={`${column} ${i}`}
                  cx={n(x(column))}
                  cy={n(y(column, i))}
                  r={column ? 2.4 : 1.4}
                />
              )),
            )}
            <g className="orange">
              {again.map((_, column) => (
                <path
                  key={column}
                  className="again"
                  d={lost(column)
                    .flatMap((i) =>
                      (column < 4 ? lost(column + 1) : all(16)).map((j) =>
                        path(bend([x(column), y(column, i)], [x(column + 1), y(column + 1, j)])),
                      ),
                    )
                    .join("")}
                />
              ))}
              {again.map((_, column) =>
                lost(column).map((i) => (
                  <circle
                    key={`${column} ${i}`}
                    className="cut"
                    cx={n(x(column))}
                    cy={n(y(column, i))}
                    r={column ? 5 : 3.4}
                  />
                )),
              )}
            </g>
            {["text", "1", "2", "3", "4", "5"].map((name, column) => (
              <text
                key={name}
                className="note"
                x={n(x(column))}
                y={low + 30}
                textAnchor={column ? "middle" : narrow ? "start" : "middle"}
              >
                {name}
              </text>
            ))}
          </>
        );
      }}
    />
  );
}

/** Four questions about the same text, and the same again after telling it to keep the lines. */
export function AskAgain({ children }: Caption) {
  const plain = [14.2, 13.3, 10.7, 12.1];
  const kept = [14.6, 1.3, 1.17, 1.19];
  return (
    <Drawing
      label="Seconds for four questions in a row. Without keeping anything they take 14.2, 13.3, 10.7 and 12.1. With the lines kept in memory the first takes 14.6, and the other three about 1.2"
      size={[640, 252]}
      narrow={[350, 252]}
      draw={(narrow) => {
        const [left, right, top, base] = [30, narrow ? 330 : 528, 20, 212];
        const x = (i: number) => left + 24 + ((right - left - 24) * i) / 3;
        const y = (seconds: number) => base - ((base - top) * seconds) / 15;
        const points = (values: number[]) => values.map((v, i): Point => [x(i), y(v)]);
        return (
          <>
            <path
              className="axis"
              d={`M${left} ${base}H${narrow ? 350 : 640}M${left} ${base}V${top - 10}`}
            />
            {[5, 10].map((seconds) => (
              <path
                key={seconds}
                className="dashed"
                d={`M${left} ${n(y(seconds))}H${narrow ? 350 : 640}`}
              />
            ))}
            {[0, 5, 10].map((seconds) => (
              <text
                key={seconds}
                className="note"
                x={left - 8}
                y={n(y(seconds) + 5)}
                textAnchor="end"
              >
                {seconds ? seconds : "0"}
              </text>
            ))}
            <text className="note" x={left + 8} y={top - 4}>
              s
            </text>
            {["TODO", "FIXME", "XXX", "HACK"].map((word, i) => (
              <text key={word} className="code" x={n(x(i))} y={base + 24} textAnchor="middle">
                {word}
              </text>
            ))}
            {plain.map((value, i) =>
              i ? (
                <path
                  key={i}
                  className="thin"
                  d={`M${n(x(i))} ${n(y(value) + 8)}V${n(y(kept[i]) - 8)}`}
                />
              ) : null,
            )}
            <path className="line" d={trace(points(plain))} />
            {points(plain).map(([px, py], i) => (
              <circle key={i} className="cut" cx={n(px)} cy={n(py)} r={5} />
            ))}
            <text
              className="note strong halo"
              x={narrow ? n(x(3) + 8) : n(x(3) + 14)}
              y={narrow ? n(y(plain[3]) - 14) : n(y(plain[3]) + 5)}
              textAnchor={narrow ? "end" : "start"}
            >
              reads it again
            </text>
            <g className="blue">
              <path className="line" d={trace(points(kept))} />
              {points(kept).map(([px, py], i) => (
                <circle key={i} className="cut" cx={n(px)} cy={n(py)} r={5} />
              ))}
              <text
                className="note strong halo"
                x={narrow ? n(x(3) + 8) : n(x(3) + 14)}
                y={narrow ? n(y(kept[3]) - 14) : n(y(kept[3]) + 5)}
                textAnchor={narrow ? "end" : "start"}
              >
                kept it
              </text>
            </g>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** One lost piece, and what has to be made again for it, after a filter and after a groupBy. */
export function NarrowWide({ children }: Caption) {
  const many = 9;
  const lost = 5;
  return (
    <Drawing
      label="Two pairs of rows with nine points each. On the left every point in the upper row is joined to one point below it. One point below is lost, in red, and one line leads to it, in orange. On the right every point is joined to every point below, and nine orange lines lead to the lost one"
      size={[640, 204]}
      narrow={[350, 204]}
      draw={(narrow) => {
        const wide = narrow ? 158 : 276;
        const [top, low] = [16, 146];
        return [0, 1].map((side) => {
          const left = side * ((narrow ? 350 : 640) - wide);
          const x = (i: number) => left + 8 + ((wide - 16) * i) / (many - 1);
          const all = steps(0, many - 1, many);
          const line = (from: number, to: number) =>
            path(bend([x(from), top], [x(to), low], true, 0.5));
          const joins = side
            ? all.flatMap((from) => all.map((to) => [from, to]))
            : all.map((i) => [i, i]);
          const needed = joins.filter(([, to]) => to === lost);
          return (
            <g key={side}>
              <path
                className={side ? "weave" : "thin"}
                d={joins
                  .filter(([, to]) => to !== lost)
                  .map(([from, to]) => line(from, to))
                  .join("")}
              />
              {all.map((i) => (
                <g key={i}>
                  <circle cx={n(x(i))} cy={top} r={2.6} />
                  <circle cx={n(x(i))} cy={low} r={2.6} />
                </g>
              ))}
              <g className="orange">
                <path className="line" d={needed.map(([from, to]) => line(from, to)).join("")} />
                {needed.map(([from]) => (
                  <circle key={from} className="cut" cx={n(x(from))} cy={top} r={5} />
                ))}
              </g>
              <g className="red">
                <circle className="cut" cx={n(x(lost))} cy={low} r={6.5} />
                <text className="note strong" x={n(x(lost))} y={low + 24} textAnchor="middle">
                  lost
                </text>
              </g>
              <text className="note" x={left + 6} y={low + 50}>
                {side ? "wide" : "narrow"}
              </text>
            </g>
          );
        });
      }}
    >
      {children}
    </Drawing>
  );
}

/** Worker, made again or not, begin and end in hundredths of a second. From the run's event log. */
const tasks =
  "3 0 3251 3281,1 0 3251 3274,0 0 3251 3282,2 0 3251 3286,1 0 3274 3294,3 0 3281 3310,0 0 3282 3307,2 0 3286 3307,1 0 3294 3309,0 0 3307 3328,2 0 3307 3328,1 0 3309 3328,3 0 3310 3335,0 0 3328 3350,2 0 3328 3351,1 0 3328 3353,1 0 3354 3364,0 0 3354 3362,3 0 3354 3368,2 0 3354 3369,0 0 3362 3371,1 0 3364 3369,3 0 3368 3377,2 0 3369 3378,1 0 3369 3376,0 0 3371 3380,1 0 3376 3385,3 0 3377 3385,2 0 3378 3389,0 0 3380 3391,3 0 3384 3390,1 0 3385 3396,0 0 3406 3446,3 0 3406 3433,1 0 3406 3445,2 0 3406 3450,3 0 3433 3456,1 0 3445 3470,0 0 3446 3471,2 0 3450 3466,3 0 3456 3481,2 0 3466 3488,1 0 3470 3493,0 0 3471 3511,3 0 3481 3504,2 0 3487 3520,1 0 3493 3522,3 0 3504 3530,0 0 3531 3548,1 0 3531 3539,3 0 3531 3543,2 0 3531 3545,1 0 3538 3548,3 0 3543 3555,2 0 3545 3552,0 0 3548 3559,1 0 3548 3556,2 0 3552 3560,3 0 3554 3566,1 0 3556 3564,0 0 3559 3570,2 0 3560 3566,1 0 3564 3572,2 0 3566 3572,3 0 3580 3587,0 0 3580 3602,2 0 3580 3608,3 0 3587 3640,0 1 3609 3706,2 1 3609 3728,3 1 3640 3716,0 1 3706 3809,3 1 3716 3799,2 1 3728 3833,3 1 3799 3936,0 1 3809 3889,2 1 3833 3889,0 1 3889 3950,2 1 3889 3983,3 1 3936 3997,0 1 3950 4040,2 1 3983 4049,3 1 3997 4065,2 1 4066 4090,3 1 4066 4090,4 1 4066 4249,0 1 4066 4088,3 1 4252 4271,0 1 4252 4274,2 1 4252 4272,4 1 4252 4282,4 1 4284 4334,0 1 4284 4310,3 1 4284 4321,2 1 4284 4325,0 1 4310 4331,0 1 4335 4365,4 1 4335 4364,3 1 4335 4370,2 1 4335 4375,3 0 4376 4395,0 0 4376 4407,2 0 4376 4400,4 0 4376 4409,3 0 4394 4415,2 0 4400 4428,0 0 4407 4426,4 0 4409 4434,3 0 4415 4438,0 0 4426 4445,2 0 4428 4448,4 0 4434 4461,3 0 4438 4457,3 0 4462 4470,2 0 4462 4477,4 0 4462 4478,0 0 4462 4472,3 0 4470 4480,0 0 4472 4476,0 0 4476 4493,2 0 4477 4487,4 0 4478 4486,3 0 4480 4491,4 0 4486 4494,2 0 4486 4500,3 0 4491 4497,0 0 4493 4499,4 0 4494 4504,3 0 4496 4505,3 0 4511 4528,2 0 4511 4535,0 0 4511 4538,4 0 4511 4541,3 0 4528 4546,2 0 4535 4554,0 0 4538 4555,4 0 4541 4563,3 0 4546 4565,2 0 4553 4577,0 0 4555 4579,4 0 4563 4586,3 0 4564 4589,2 0 4578 4596,0 0 4579 4599,4 0 4586 4608,0 0 4609 4615,2 0 4609 4618,3 0 4609 4619,4 0 4609 4620,0 0 4615 4625,2 0 4618 4630,3 0 4619 4627,4 0 4620 4633,0 0 4625 4635,3 0 4627 4637,2 0 4629 4642,4 0 4633 4649,0 0 4635 4648,3 0 4637 4652,2 0 4642 4654,0 0 4648 4656,0 0 4660 4683,4 0 4660 4683,3 0 4660 4684,2 0 4660 4692,0 0 4683 4701,4 0 4683 4713,3 0 4684 4704,2 0 4692 4710,0 0 4701 4722,3 0 4704 4724,2 0 4710 4733,4 0 4713 4732,0 0 4722 4741,3 0 4724 4744,4 0 4732 4754,2 0 4733 4756,0 0 4757 4767,2 0 4757 4767,4 0 4757 4768,3 0 4757 4772,0 0 4767 4777,2 0 4767 4773,4 0 4768 4782,3 0 4772 4784,2 0 4773 4785,0 0 4775 4789,4 0 4781 4794,3 0 4783 4791,2 0 4785 4788,2 0 4788 4798,0 0 4789 4800,3 0 4791 4798"
    .split(",")
    .map((one) => one.split(" ").map(Number));

/** Rounds 3 to 7 of the run, one row for a worker. */
export function Killed({ children }: Caption) {
  const rounds: [number, number][] = [
    [32.51, 33.96],
    [34.06, 35.73],
    [35.75, 45.05],
    [45.11, 46.56],
    [46.6, 48],
  ];
  return (
    <Drawing
      label="Rows of short strokes along time, one row for a worker. Rounds three and four take a second and a half each. Then the second worker is killed. Round five fills nine seconds with orange strokes in the other rows, work that is done again, and a new worker joins at the end of it. Rounds six and seven are short again"
      size={[640, 186]}
      narrow={[350, 186]}
      draw={(narrow) => {
        const left = narrow ? 20 : 78;
        const x = (at: number) => left + (((narrow ? 344 : 634) - left) * (at - 32.45)) / 15.6;
        const y = (row: number) => 12 + row * 26;
        const names = narrow
          ? ["1", "2", "3", "4", "5"]
          : ["worker 1", "worker 2", "worker 3", "worker 4", "a new one"];
        return (
          <>
            {names.map((name, row) => (
              <text key={name} className="note" x={0} y={y(row) + 5}>
                {name}
              </text>
            ))}
            {[0, 1].map((redo) => (
              <g key={redo} className={redo ? "orange" : undefined}>
                <path
                  className="stretch adding"
                  d={tasks
                    .filter((task) => task[1] === redo)
                    .map(
                      ([row, , from, to]) =>
                        `M${n(x(from / 100) + 0.4)} ${y(row)}H${n(Math.max(x(from / 100) + 0.9, x(to / 100) - 0.4))}`,
                    )
                    .join("")}
                />
              </g>
            ))}
            <g className="red">
              <circle className="cut" cx={n(x(35.76))} cy={y(1)} r={6} />
              <text className="note strong" x={n(x(35.76) + 14)} y={y(1) + 5}>
                killed
              </text>
            </g>
            {rounds.map(([from, to], i) => (
              <g key={i} className={i === 2 ? "orange" : undefined}>
                <path
                  className={i === 2 ? "line" : "axis"}
                  d={`M${n(x(from) + 1.5)} 142H${n(x(to) - 1.5)}`}
                />
                <text
                  className={i === 2 ? "note strong" : "note"}
                  x={n((x(from) + x(to)) / 2)}
                  y={163}
                  textAnchor="middle"
                >
                  {i === 2 ? "round 5: 9.3 s" : i + 3}
                </text>
              </g>
            ))}
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}
