"use client";

import { bend, n, path, steps, type Caption, type Point } from "./draw";
import { Drawing, Mono } from "./Drawing";

/* Blue is the word to follow, red is work that was lost, orange is work done a second time. */

/**
 * The six commonest words of Linux 6.12 in the order they stand in the text, one in every 100,000.
 * The long run of 0 is graphics drivers, which are mostly lists of `#define`.
 */
const text =
  "33105031130044131121000000000000000000000000000000000000000000021030152143152101114524540330105103134513113404241103030013255513100123325";
const words = ["define", "struct", "if", "the", "return", "int"];

/** The words in the order they come, and under them each with its own. */
export function WordsGather() {
  return (
    <Drawing
      label="A row of points along the text, one for every hundred thousand words. A thin curve runs down from each to one of six groups. The biggest group, define, is blue, and its lines come from everywhere, most of them from one long stretch"
      size={[760, 300]}
      narrow={[340, 330]}
      draw={(narrow) => {
        const all = [...text].filter((_, i) => !narrow || i % 2 === 0).map(Number);
        const [left, right] = narrow ? [6, 334] : [34, 726];
        const [top, low] = narrow ? [30, 262] : [30, 238];
        const x = (i: number) => left + ((right - left) * i) / (all.length - 1);
        // The groups fill the same width, with a gap between them.
        const gap = narrow ? 13 : 26;
        const each = (right - left - gap * (words.length - 1)) / (all.length - words.length);
        const groups = words.map((_, word) => all.filter((one) => one === word).length);
        const starts = groups.map(
          (_, word) =>
            left + groups.slice(0, word).reduce((sum, count) => sum + (count - 1) * each + gap, 0),
        );
        const seen = words.map(() => 0);
        const lines = all.map((word, i) => ({
          word,
          curve: bend([x(i), top], [starts[word] + seen[word]++ * each, low], true, 0.52),
        }));
        const of = (blue: boolean) => lines.filter(({ word }) => (word === 0) === blue);
        const middle = (word: number) => starts[word] + ((groups[word] - 1) * each) / 2;
        return (
          <>
            <path className="axis" d={`M${left} ${top}H${right}`} />
            {[false, true].map((blue) => (
              <g key={String(blue)} className={blue ? "blue" : undefined}>
                <path
                  className={blue ? "thin followed" : "thin"}
                  d={of(blue)
                    .map(({ curve }) => path(curve))
                    .join("")}
                />
                {of(blue).map(({ curve }, i) => (
                  <g key={i}>
                    <circle cx={n(curve[0][0])} cy={top} r={1.7} />
                    <circle cx={n(curve[3][0])} cy={low} r={1.7} />
                  </g>
                ))}
              </g>
            ))}
            {words.map((word, i) => (
              <g key={word} className={i ? undefined : "blue"}>
                <path
                  className={i ? "axis" : "line"}
                  d={`M${n(starts[i] - 2)} ${low + 10}H${n(starts[i] + (groups[i] - 1) * each + 2)}`}
                />
                <text
                  className={i ? "note" : "note strong"}
                  x={n(middle(i))}
                  y={low + 30 + (narrow && i % 2 ? 17 : 0)}
                  textAnchor={narrow && i === 5 ? "end" : "middle"}
                >
                  {word}
                </text>
              </g>
            ))}
          </>
        );
      }}
    />
  );
}

/** What each of the four machines counted, and the machine each word goes to. */
const counted = [
  { word: "define", by: [1648775, 1179317, 1503345, 1357448] },
  { word: "int", by: [312894, 272790, 246881, 251561] },
  { word: "struct", by: [631686, 640550, 529075, 544002] },
  { word: "return", by: [335828, 281037, 283468, 252259] },
];
const whole = (value: number) => value.toLocaleString("en-GB");

/** Every machine sends the same word to the same place. A line is as wide as what it carries. */
export function ByWord({ children }: Caption) {
  return (
    <Drawing
      label="Four points on the left, one for each machine, and four on the right, one for each word. A curve runs from every point on the left to every point on the right, as wide as the count it carries. The four blue ones, for define, are the widest and come to 5,688,885"
      size={[640, 256]}
      narrow={[350, 256]}
      draw={(narrow) => {
        const [start, end] = narrow ? [30, 226] : [96, 470];
        const row = (i: number) => 26 + i * 66;
        const width = (value: number) => (value / 1648775) * 11;
        // The lines of one point lie next to each other.
        const spread = (values: number[], i: number) => {
          const sum = values.reduce((a, b) => a + width(b) + 1, 0);
          return (
            values.slice(0, i).reduce((a, b) => a + width(b) + 1, 0) +
            width(values[i]) / 2 -
            sum / 2
          );
        };
        const lines = counted.flatMap(({ by }, to) =>
          by.map((value, from) => ({
            to,
            value,
            curve: bend(
              [
                start,
                row(from) +
                  spread(
                    counted.map((word) => word.by[from]),
                    to,
                  ),
              ],
              [end, row(to) + spread(by, from)],
            ),
          })),
        );
        return (
          <>
            {[...lines].reverse().map(({ to, value, curve }, i) => (
              <g key={i} className={to ? undefined : "blue"}>
                <path className="flow" d={path(curve)} style={{ strokeWidth: n(width(value)) }} />
              </g>
            ))}
            {counted.map(({ word, by }, i) => (
              <g key={word}>
                <text className="note" x={start - 12} y={row(i) + 5} textAnchor="end">
                  {narrow ? i + 1 : `machine ${i + 1}`}
                </text>
                <g className={i ? undefined : "blue"}>
                  <Mono x={end + 14} y={row(i) - (narrow ? 4 : -5)}>
                    {word}
                  </Mono>
                  <text
                    className="note strong"
                    x={narrow ? end + 14 : 640}
                    y={row(i) + (narrow ? 15 : 5)}
                    textAnchor={narrow ? "start" : "end"}
                  >
                    {whole(by.reduce((a, b) => a + b))}
                  </text>
                </g>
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

/** Thirteen words in a row from lib/clz_ctz.c, as the map function hands them over. */
const line = "int __weak __ctzsi int val int __weak __ctzsi int val return __ffs val".split(" ");
const pairs = [...new Set(line)].map((word) => ({
  word,
  count: line.filter((other) => other === word).length,
}));

/** The ones are added up before they leave the machine. */
export function AddFirst({ children }: Caption) {
  return (
    <Drawing
      label="Thirteen words of code in a row, each worth one. A curve runs from each to one of six words below, where the same words meet and are added up: int 4, __weak 2, __ctzsi 2, val 3, return 1, __ffs 1"
      size={[640, 176]}
      narrow={[350, 330]}
      draw={(narrow) => {
        // On a phone the row of words stands upright.
        const letters = line.join("").length * 8.1;
        const space = (640 - letters) / (line.length - 1);
        let at = 0;
        const from = line.map((word, i): Point => {
          if (narrow) return [92, 14 + i * 25];
          const middle = at + word.length * 4.05;
          at += word.length * 8.1 + space;
          return [middle, 32];
        });
        const to = pairs.map((_, i): Point => (narrow ? [232, 40 + i * 50] : [58 + i * 105, 130]));
        const blue = (word: string) => (word === "int" ? "blue" : undefined);
        return (
          <>
            {line.map((word, i) => (
              <g key={i} className={blue(word)}>
                <Mono
                  x={from[i][0] - (narrow ? 14 : 0)}
                  y={narrow ? from[i][1] + 5 : 16}
                  end={narrow ? "end" : "middle"}
                >
                  {word}
                </Mono>
                <circle cx={n(from[i][0])} cy={n(from[i][1])} r={2.4} />
                <path
                  className={blue(word) ? "line" : "thin"}
                  d={path(
                    bend(from[i], to[pairs.findIndex((pair) => pair.word === word)], !narrow),
                  )}
                />
              </g>
            ))}
            {pairs.map(({ word, count }, i) => (
              <g key={word} className={blue(word)}>
                <circle className="cut" cx={to[i][0]} cy={to[i][1]} r={6} />
                <Mono
                  x={to[i][0] + (narrow ? 16 : -8)}
                  y={to[i][1] + (narrow ? 5 : 30)}
                  end={narrow ? undefined : "middle"}
                >
                  {word}
                </Mono>
                <text
                  className="word"
                  x={n(to[i][0] + (narrow ? 24 : 0) + word.length * (narrow ? 8.1 : 4.05))}
                  y={to[i][1] + (narrow ? 6 : 31)}
                >
                  {count}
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

/** One piece of work: which machine, what it was, when it began and ended, in hundredths of a second.
    0 is a map, 1 a map done again, 2 a reduce, 3 a reduce done again, 4 cut off when its machine died. */
type Work = [machine: number, kind: number, from: number, to: number];
const read = (text: string) => text.split(",").map((one) => one.split(" ").map(Number) as Work);

/* The real runs, from blog/map-reduce/mr.py. */
const died = read(
  "0 0 0 90,1 0 0 84,2 0 0 64,3 0 0 77,2 0 64 115,3 0 77 150,1 0 84 170,0 0 90 172,2 0 115 170,3 0 150 235,1 0 170 223,2 0 170 223,0 0 172 238,1 0 223 283,2 0 223 275,3 0 235 302,0 0 238 276,2 0 275 316,0 0 276 304,1 0 283 314,3 0 302 349,0 0 304 331,1 0 314 382,2 0 316 346,0 0 331 369,2 0 346 381,3 0 349 420,0 0 369 402,2 0 381 410,1 0 382 429,0 0 402 433,2 0 410 437,3 0 420 456,1 0 429 503,0 0 433 471,2 0 437 467,3 0 456 497,2 0 467 494,0 0 471 504,2 0 494 545,3 0 497 544,1 0 503 556,0 0 504 568,3 0 544 614,2 0 545 594,1 0 556 604,0 0 568 638,2 0 594 645,1 0 604 659,3 0 614 667,0 0 638 711,2 0 645 696,1 0 659 718,3 0 667 716,2 0 696 744,0 0 711 782,3 0 716 758,1 0 718 794,2 0 744 789,3 0 758 806,0 0 782 837,2 0 789 848,1 4 794 801,3 1 806 884,0 1 837 894,2 1 848 889,3 1 884 946,2 1 889 922,0 1 894 978,2 1 922 953,3 1 946 1015,2 1 953 999,0 1 978 1046,2 1 999 1060,3 1 1015 1089,0 1 1046 1102,2 1 1060 1138,3 0 1089 1167,0 0 1102 1162,2 0 1138 1221,0 0 1162 1236,3 0 1167 1243,2 0 1221 1302,0 0 1236 1324,3 0 1243 1332,2 0 1302 1387,0 0 1324 1399,3 0 1332 1415,2 0 1387 1476,0 0 1399 1478,3 0 1415 1489,2 0 1476 1548,0 0 1478 1555,3 0 1489 1539,3 0 1539 1589,2 0 1548 1614,0 2 1614 1779,2 2 1614 1786,3 2 1614 1784,0 2 1779 1922",
);
const slow = read(
  "0 0 0 97,1 0 0 98,2 0 0 72,3 0 0 1011,2 0 72 142,0 0 97 181,1 0 98 177,2 0 142 215,1 0 177 260,0 0 181 253,2 0 215 263,0 0 253 350,1 0 260 315,2 0 263 330,1 0 315 379,2 0 330 380,0 0 350 394,1 0 379 418,2 0 380 417,0 0 394 425,2 0 417 447,1 0 418 450,0 0 425 490,2 0 447 475,1 0 450 511,2 0 475 508,0 0 490 535,2 0 508 542,1 0 511 542,0 0 535 570,1 0 542 576,2 0 542 576,0 0 570 607,1 0 576 613,2 0 576 627,0 0 607 639,1 0 613 671,2 0 627 672,0 0 639 675,1 0 671 744,2 0 672 744,0 0 675 757,1 0 744 805,2 0 744 803,0 0 757 838,2 0 803 860,1 0 805 863,0 0 838 904,2 0 860 922,1 0 863 924,0 0 904 963,2 0 922 981,1 0 924 982,0 0 963 1024,2 0 981 1046,1 0 982 1036,3 0 1011 1446,0 0 1024 1088,1 0 1036 1098,2 0 1046 1106,0 0 1088 1151,1 0 1098 1157,2 0 1106 1167,0 0 1151 1214,1 0 1157 1228,2 0 1167 1232,0 0 1214 1273,1 0 1228 1284,2 0 1232 1297,0 0 1273 1353,1 0 1284 1359,2 0 1297 1362,0 0 1353 1409,1 0 1359 1413,2 0 1362 1416,0 0 1409 1464,1 0 1413 1464,2 0 1416 1464,3 0 1446 1882,0 0 1464 1513,1 0 1464 1515,2 0 1464 1521,0 2 1882 2038,1 2 1882 2018,2 2 1882 2010,3 2 1882 3229",
);
const helped = read(
  "0 0 0 88,1 0 0 89,2 0 0 80,3 0 0 389,2 0 80 158,0 0 88 157,1 0 89 174,0 0 157 233,2 0 158 235,1 0 174 259,0 0 233 288,2 0 235 296,1 0 259 325,0 0 288 362,2 0 296 355,1 0 325 391,2 0 355 392,0 0 362 410,3 0 389 628,1 0 391 438,2 0 392 423,0 0 410 442,2 0 423 484,1 0 438 479,0 0 442 481,1 0 479 530,0 0 481 522,2 0 484 514,2 0 514 540,0 0 522 552,1 0 530 579,2 0 540 566,0 0 552 586,2 0 566 612,1 0 579 634,0 0 586 621,2 0 612 659,0 0 621 652,3 0 628 1018,1 0 634 684,0 0 652 701,2 0 659 714,1 0 684 751,0 0 701 773,2 0 714 787,1 0 751 826,0 0 773 844,2 0 787 859,1 0 826 906,0 0 844 921,2 0 859 928,1 0 906 986,0 0 921 995,2 0 928 1006,1 0 986 1051,0 0 995 1044,2 0 1006 1070,3 0 1018 1422,0 0 1044 1090,1 0 1051 1108,2 0 1070 1155,0 0 1090 1165,1 0 1108 1178,2 0 1155 1210,0 0 1165 1228,1 0 1178 1255,2 0 1210 1263,0 0 1228 1288,1 0 1255 1339,2 0 1263 1321,0 0 1288 1359,2 0 1321 1376,1 0 1339 1418,0 0 1359 1437,2 0 1376 1432,1 0 1418 1499,3 0 1422 1848,2 0 1432 1495,0 0 1437 1513,2 0 1495 1564,1 0 1499 1574,0 0 1513 1571,2 1 1564 1640,0 1 1571 1622,1 1 1574 1650,0 1 1622 1681,2 2 1640 1821,1 2 1650 1823,0 2 1681 1831,1 3 1823 1997,0 2 1831 2017",
);

/** Who did what, and when: one row for a machine, one stroke for a piece of text. */
function Runs({
  work,
  x,
  y,
  names,
}: {
  work: Work[];
  x: (seconds: number) => number;
  y: number;
  names: string[];
}) {
  const tones = ["", "orange", "", "orange", "red"];
  // A machine that died took everything it had finished with it.
  const dead = work.find(([, kind]) => kind === 4)?.[0];
  return (
    <>
      {names.map((name, i) => (
        <text key={i} className="note" x={0} y={y + i * 26 + 5}>
          {name}
        </text>
      ))}
      {work.map(([machine, kind, from, to], i) => (
        <g key={i} className={machine === dead ? "red" : tones[kind]}>
          <path
            className={kind > 1 && kind < 4 ? "stretch adding" : "stretch"}
            d={`M${n(x(from / 100) + 0.8)} ${y + machine * 26}H${n(x(to / 100) - 0.8)}`}
          />
        </g>
      ))}
    </>
  );
}

/** Seconds along the bottom, and how long it all took. */
function Seconds({
  x,
  y,
  end,
  marks,
  high,
}: {
  x: (seconds: number) => number;
  y: number;
  end: number;
  marks: number[];
  high: number;
}) {
  return (
    <>
      <path className="axis" d={`M${n(x(0))} ${y}H${n(x(end))}`} />
      {marks.map((at) => (
        <g key={at}>
          <path className="axis" d={`M${n(x(at))} ${y - 3}v6`} />
          <text className="note" x={n(x(at))} y={y + 20} textAnchor={at ? "middle" : "start"}>
            {at}
          </text>
        </g>
      ))}
      <path className="dashed" d={`M${n(x(end))} ${y - high}V${y + 4}`} />
      <text className="note strong" x={n(x(end))} y={y + 20} textAnchor="end">
        {end} s
      </text>
    </>
  );
}

const machine = (narrow: boolean, last?: string) =>
  [1, 2, 3, 4].map((i) => (narrow ? `${i}` : i === 4 && last ? last : `machine ${i}`));

/** A machine is killed after 8 seconds, and the others do its pieces again. */
export function MachineDied({ children }: Caption) {
  return (
    <Drawing
      label="Four rows of short strokes along time, one row for a machine, one stroke for a piece of text. The second row is red and ends after 8 seconds. In the other three, orange strokes follow: the same pieces, done again. It all takes 19.2 seconds"
      size={[640, 150]}
      narrow={[350, 150]}
      draw={(narrow) => {
        const left = narrow ? 20 : 82;
        const x = (at: number) => left + (((narrow ? 344 : 634) - left) * at) / 19.3;
        return (
          <>
            <Runs work={died} x={x} y={14} names={machine(narrow)} />
            <g className="red">
              <circle className="cut" cx={n(x(8.01))} cy={40} r={6} />
              <text className="note strong" x={n(x(8) + 14)} y={45}>
                killed after 8 s
              </text>
            </g>
            <Seconds x={x} y={118} end={19.2} marks={[0, 4, 8, 12, 16]} high={114} />
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** One machine of four is eight times slower, without and with second copies at the end. */
export function MachineSlow({ children }: Caption) {
  return (
    <Drawing
      label="The same work twice, with one machine that is eight times slower. On top the other three rows are empty for the second half, and it takes 32.3 seconds. Below, orange strokes fill that time: copies of the pieces that are still running. It takes 20.2 seconds"
      size={[640, 324]}
      narrow={[350, 324]}
      draw={(narrow) => {
        const left = narrow ? 20 : 92;
        const x = (at: number) => left + (((narrow ? 344 : 634) - left) * at) / 32.4;
        const names = machine(narrow, "the slow one");
        return (
          <>
            <Runs work={slow} x={x} y={14} names={names} />
            <Seconds x={x} y={118} end={32.3} marks={[0, 8, 16, 24]} high={114} />
            <Runs work={helped} x={x} y={188} names={names} />
            <Seconds x={x} y={292} end={20.2} marks={narrow ? [0, 8] : [0, 8, 16]} high={114} />
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** Two jobs in a row. The data is only ever in memory between two stops at a disk. */
export function ThroughDisks({ children }: Caption) {
  return (
    <Drawing
      label="A line that goes up and down between two levels, memory above and disk below. It rises through map, falls to disk, rises through reduce, falls to disk, and does the same again for a second job. It touches the disk five times"
      size={[640, 176]}
      narrow={[350, 176]}
      draw={(narrow) => {
        const [left, right] = narrow ? [12, 338] : [40, 620];
        const [high, low] = [44, 116];
        const x = (i: number) => left + ((right - left) * i) / 4;
        const half = (x(1) - x(0)) / 2;
        return (
          <>
            <path className="dashed" d={`M0 ${high}H${narrow ? 350 : 640}`} />
            <path className="axis" d={`M0 ${low}H${narrow ? 350 : 640}`} />
            <path
              className="line"
              d={[0, 1, 2, 3]
                .map(
                  (i) =>
                    path(bend([x(i), low], [x(i) + half, high], false, 0.45)) +
                    path(bend([x(i) + half, high], [x(i + 1), low], false, 0.45)),
                )
                .join("")}
            />
            {[0, 1, 2, 3].map((i) => (
              <Mono key={i} x={x(i) + half} y={high - 14} end="middle">
                {i % 2 ? "reduce" : "map"}
              </Mono>
            ))}
            <g className="blue">
              {steps(0, 4, 5).map((i) => (
                <circle key={i} className="cut" cx={n(x(i))} cy={low} r={6} />
              ))}
            </g>
            {[0, 2].map((i) => (
              <g key={i}>
                <path className="axis" d={`M${n(x(i) + 10)} ${low + 26}H${n(x(i + 2) - 10)}`} />
                <text className="note" x={n(x(i + 1))} y={low + 45} textAnchor="middle">
                  {i ? "second job" : "first job"}
                </text>
              </g>
            ))}
            <text className="note halo" x={0} y={high - 8}>
              {narrow ? "" : "memory"}
            </text>
            <text className="note halo" x={0} y={low + 20}>
              {narrow ? "" : "disk"}
            </text>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}
