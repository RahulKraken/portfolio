"use client";

import { Box } from "./Box";
import { between, chance, clamp, ease, n, type Caption } from "./draw";
import { Moving } from "./Moving";

/* Blue is the word to follow, red is work that was lost, orange is work done a second time. */

/** How often each word is in Linux 6.12, one square for 50,000. */
const words = [
  { word: "define", squares: 114, cols: 15, tone: "blue" },
  { word: "struct", squares: 47, cols: 6, tone: "orange" },
  { word: "if", squares: 35, cols: 5, shade: 0.34 },
  { word: "the", squares: 31, cols: 4, shade: 0.22 },
  { word: "return", squares: 23, cols: 3, shade: 0.12 },
  { word: "int", squares: 22, cols: 3, shade: 0.05 },
];

const shuffled = (spots: number) =>
  Array.from({ length: spots }, (_, i) => i).sort((a, b) => chance(a * 7 + 3) - chance(b * 7 + 3));

type Square = {
  word: number;
  from: [number, number];
  to: [number, number];
  /** When it lets go of the page, when it leaves its pile again, and how long each takes. */
  falls: number;
  leaves: number;
  takes: number;
};

/** Every square's place in the text, and its place in the pile of its word. */
const layout = (narrow: boolean) => {
  const cell = narrow ? 16 : 18;
  const across = narrow ? 21 : 42;
  const spots = shuffled(across * (narrow ? 27 : 16));
  const squares: Square[] = [];
  const labels: [number, number][] = [];
  let left = 1;
  let top = 4;
  let k = 0;
  words.forEach(({ squares: count, cols }, word) => {
    const wide = narrow ? across : cols;
    const rows = Math.ceil(count / wide);
    const x0 = narrow ? 2 : left;
    const floor = narrow ? top + rows * cell : 206;
    labels.push(narrow ? [x0, floor + 17] : [x0 + 1, 232]);
    for (let i = 0; i < count; i++, k++) {
      const row = Math.floor(i / wide);
      const from: [number, number] = [
        2 + (spots[k] % across) * cell,
        6 + Math.floor(spots[k] / across) * cell,
      ];
      const to: [number, number] = [x0 + (i % wide) * cell, floor - (row + 1) * cell];
      // The bottom of a pile lands first and leaves last. A longer way takes more time.
      const wait = chance(i * 11 + 5) * 0.5;
      squares.push({
        word,
        from,
        to,
        falls: 1 + (row / rows) * 1.3 + wait,
        leaves: 9.2 + (1 - row / rows) * 1.1 + wait,
        takes: 1.1 + 0.055 * Math.sqrt(Math.hypot(to[0] - from[0], to[1] - from[1])),
      });
    }
    left += cols * cell + 22;
    top += rows * cell + 30;
  });
  return { cell, squares, labels };
};
const wideLayout = layout(false);
const narrowLayout = layout(true);

/** The six commonest words of the kernel, first where they are, then each with its own. */
export function WordsGather() {
  return (
    <Moving
      label="Small squares scattered over a page, one colour for each word. They gather into six blocks: define is the biggest, then struct, if, the, return and int"
      size={[760, 300]}
      narrow={[340, 448]}
      from={7}
      draw={(t, narrow) => {
        const { cell, squares, labels } = narrow ? narrowLayout : wideLayout;
        const at = t % 13.4;
        const named = between(at, 4.6, 5.4) * (1 - between(at, 8.7, 9.4));
        return (
          <>
            {squares.map(({ from, to, word, falls, leaves, takes }, i) => {
              const { tone, shade = 0.75 } = words[word] as { tone?: string; shade?: number };
              // It slides over first and then sinks onto the pile, so it comes down from above.
              const [x, y] = [0.72, 1].map((end, k) => {
                const begin = k * 0.2;
                const down = between(at, falls + takes * begin, falls + takes * end);
                const back = between(at, leaves + takes * begin, leaves + takes * end);
                return from[k] + (to[k] - from[k]) * (down - back);
              });
              return (
                <g key={i} className={tone}>
                  <rect
                    className="fill edged"
                    x={n(x)}
                    y={n(y)}
                    width={cell - 4}
                    height={cell - 4}
                    style={{ fillOpacity: n(tone ? 0.75 : shade) }}
                  />
                </g>
              );
            })}
            {words.map(({ word, tone }, i) => (
              <g key={word} className={tone} style={{ opacity: n(named) }}>
                <text className="code" x={labels[i][0]} y={labels[i][1]}>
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
  { word: "define", by: [1648775, 1179317, 1503345, 1357448], tone: "blue" },
  { word: "int", by: [312894, 272790, 246881, 251561] },
  { word: "struct", by: [631686, 640550, 529075, 544002] },
  { word: "return", by: [335828, 281037, 283468, 252259] },
];

const whole = (value: number) => Math.round(value).toLocaleString("en-GB");

/** Every machine sends the same word to the same place, without asking anyone. */
export function ByWord({ children }: Caption) {
  return (
    <Moving
      label="Four machines on the left, each with its own count of four words. Each word goes to one machine on the right, which adds up the four counts. define comes to 5,688,885"
      size={[640, 268]}
      narrow={[350, 268]}
      from={7}
      draw={(t, narrow) => {
        const at = t % 10;
        const row = (i: number) => 36 + i * 62;
        const start = narrow ? 82 : 210;
        const end = narrow ? 196 : 430;
        const out = 1 - between(at, 9, 9.6);
        const path = (from: number, to: number) => {
          const middle = (start + end) / 2;
          return `M${start} ${row(from)}C${middle} ${row(from)} ${middle} ${row(to)} ${end} ${row(to)}`;
        };
        const spot = (from: number, to: number, share: number): [number, number] => {
          const s = 1 - share;
          const middle = (start + end) / 2;
          const x = s ** 3 * start + 3 * s * share * middle + share ** 3 * end;
          const y =
            (s ** 3 + 3 * s ** 2 * share) * row(from) + (3 * s * share ** 2 + share ** 3) * row(to);
          return [x, y];
        };
        return (
          <>
            {counted.map((_, to) =>
              counted.map((__, from) => (
                <path
                  key={`${from}${to}`}
                  className={to ? "wire" : "wire strong-wire"}
                  d={path(from, to)}
                />
              )),
            )}
            {counted.map(({ word, by, tone }, to) => {
              const arrived = by.map((_, from) =>
                between(at, 1.4 + to * 0.7 + from * 0.35, 1.7 + to * 0.7 + from * 0.35),
              );
              const total = by.reduce((sum, value, from) => sum + value * arrived[from], 0);
              return (
                <g key={word}>
                  <g className={tone}>
                    <rect
                      className="box"
                      x={end + 6}
                      y={row(to) - 24}
                      width={narrow ? 146 : 204}
                      height={48}
                      rx={3}
                    />
                    <rect
                      className="fill"
                      x={end + 6}
                      y={row(to) - 24}
                      width={narrow ? 146 : 204}
                      height={48}
                      rx={3}
                      style={{ fillOpacity: tone ? 0.12 : 0 }}
                    />
                    <text className="code" x={end + 18} y={narrow ? row(to) - 5 : row(to) + 5}>
                      {word}
                    </text>
                    <text
                      className="number"
                      x={narrow ? end + 18 : end + 198}
                      y={narrow ? row(to) + 15 : row(to) + 6}
                      textAnchor={narrow ? "start" : "end"}
                      style={{ fillOpacity: n(between(at, 1.2 + to * 0.7, 1.6 + to * 0.7) * out) }}
                    >
                      {whole(total)}
                    </text>
                  </g>
                  {by.map((_, from) => {
                    const go = between(
                      at,
                      0.2 + to * 0.7 + from * 0.35,
                      1.6 + to * 0.7 + from * 0.35,
                    );
                    const [x, y] = spot(from, to, go);
                    const seen = between(go, 0, 0.08) * (1 - between(go, 0.92, 1));
                    return (
                      <g key={from} className={tone}>
                        <rect
                          className="fill edged"
                          x={n(x - 6)}
                          y={n(y - 6)}
                          width={12}
                          height={12}
                          style={{ opacity: n(seen), fillOpacity: tone ? 0.9 : 0.25 }}
                        />
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {counted[0].by.map((value, i) => (
              <g key={i}>
                <text className="note" x={0} y={narrow ? row(i) - 6 : row(i) + 5}>
                  {narrow ? `no. ${i + 1}` : `machine ${i + 1}`}
                </text>
                <g className="blue">
                  <text
                    className="number"
                    x={narrow ? 0 : start - 14}
                    y={narrow ? row(i) + 14 : row(i) + 6}
                    textAnchor={narrow ? "start" : "end"}
                  >
                    {whole(value)}
                  </text>
                </g>
              </g>
            ))}
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** Thirteen words in a row from lib/clz_ctz.c, as the map function hands them over. */
const line = "int __weak __ctzsi int val int __weak __ctzsi int val return __ffs val".split(" ");
const pairs = [...new Set(line)].map((word) => ({
  word,
  count: line.filter((other) => other === word).length,
}));
const wide = (word: string) => word.length * 8.2 + 20;

/** Lays boxes in rows, left to right. */
function flow(widths: number[], width: number, y: number, step: number, gap: number) {
  let x = 0;
  return widths.map((w) => {
    if (x + w > width) {
      x = 0;
      y += step;
    }
    const place: [number, number] = [x, y];
    x += w + gap;
    return place;
  });
}

/** The ones are added up before they leave the machine. */
export function AddFirst({ children }: Caption) {
  const place = (narrow: boolean) => ({
    from: flow(line.map(wide), narrow ? 350 : 520, 4, 46, 10),
    to: flow(
      pairs.map(({ word }) => wide(word) + 26),
      narrow ? 350 : 640,
      narrow ? 220 : 128,
      46,
      narrow ? 12 : 20,
    ),
  });
  const places = [place(false), place(true)];
  return (
    <Moving
      label="Thirteen words of code, each worth one. The same words slide on top of each other, and six pairs are left: int 4, __weak 2, __ctzsi 2, val 3, return 1, __ffs 1"
      size={[640, 172]}
      narrow={[350, 314]}
      from={5}
      draw={(t, narrow) => {
        const { from, to } = places[narrow ? 1 : 0];
        const at = t % 9;
        const end = 1 - between(at, 8, 8.5);
        const start = between(at, 0, 0.4);
        return (
          <>
            {line.map((word, i) => (
              <g key={`f${i}`} style={{ opacity: 0.35 }}>
                <Box x={from[i][0]} y={from[i][1]} w={wide(word)} mono>
                  {word}
                </Box>
              </g>
            ))}
            {pairs.map(({ word, count }, k) => {
              const last = line.lastIndexOf(word);
              const done = between(at, 2.3 + last * 0.16, 2.7 + last * 0.16);
              return (
                <g key={word} className={k ? undefined : "blue"} style={{ opacity: n(done * end) }}>
                  <text className="number" x={n(to[k][0] + wide(word) + 7)} y={to[k][1] + 23}>
                    {count}
                  </text>
                </g>
              );
            })}
            {line.map((word, i) => {
              const target = to[pairs.findIndex((pair) => pair.word === word)];
              const go = between(at, 0.8 + i * 0.16, 2.2 + i * 0.16);
              return (
                <g key={i} style={{ opacity: n(start * end) }}>
                  <Box
                    x={from[i][0] + (target[0] - from[i][0]) * go}
                    y={from[i][1] + (target[1] - from[i][1]) * go}
                    w={wide(word)}
                    mono
                    tone={word === "int" ? "blue" : undefined}
                    on={word === "int" ? 0.14 : 0}
                  >
                    {word}
                  </Box>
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

/** Who did what, up to `now` seconds. */
function Runs({
  work,
  now,
  scale,
  left,
  y,
  lost,
}: {
  work: Work[];
  now: number;
  scale: number;
  left: number;
  y: number;
  /** The machine that dies, and when. */
  lost?: { machine: number; at: number };
}) {
  const height = 20;
  return work.map(([machine, kind, from, to], i) => {
    const end = Math.min(to / 100, now);
    const width = (end - from / 100) * scale - 1.2;
    if (width <= 0) return null;
    const again = kind === 1 || kind === 3;
    const gone = lost?.machine === machine ? between(now, lost.at, lost.at + 0.9) : 0;
    const box = {
      x: n(left + (from / 100) * scale),
      y: y + machine * 30,
      width: n(width),
      height,
      rx: 1.5,
    };
    return (
      <g key={i}>
        <g className={again ? "orange" : undefined}>
          <rect
            className="fill"
            {...box}
            style={{ fillOpacity: n((again ? 0.75 : kind === 2 ? 0.5 : 0.2) * (1 - gone)) }}
          />
        </g>
        {gone > 0 && (
          <g className="red">
            <rect className="fill" {...box} style={{ fillOpacity: n(0.6 * gone) }} />
          </g>
        )}
      </g>
    );
  });
}

const machines = (y: number, name: (i: number) => string) =>
  [0, 1, 2, 3].map((i) => (
    <text key={i} className="note" x={0} y={y + i * 30 + 15}>
      {name(i)}
    </text>
  ));

/** The time now, under the end of the work. */
function Clock({ x, y, now, end }: { x: number; y: number; now: number; end: number }) {
  return (
    <>
      <path className="faint" d={`M${n(x)} ${y - 128}V${y + 4}`} />
      <text className="number" x={n(x)} y={y + 24} textAnchor={now > end * 0.8 ? "end" : "middle"}>
        {Math.min(now, end).toFixed(1)} s
      </text>
    </>
  );
}

/** A machine is killed after 8 seconds, and the others do its pieces again. */
export function MachineDied({ children }: Caption) {
  return (
    <Moving
      label="Four machines work through pieces of text. After 8 seconds the second one dies. Its thirteen finished pieces turn red, and the other three do them again. The whole count takes 19.2 seconds"
      size={[640, 172]}
      narrow={[350, 172]}
      from={9.4}
      draw={(t, narrow) => {
        const at = t % 13.5;
        const now = 19.3 * clamp(at / 9.65);
        const left = narrow ? 26 : 84;
        const scale = ((narrow ? 350 : 640) - left) / 19.3;
        const seen = between(at, 0, 0.3) * (1 - between(at, 12.6, 13.2));
        return (
          <>
            {machines(4, (i) => (narrow ? `${i + 1}` : `machine ${i + 1}`))}
            <g style={{ opacity: n(seen) }}>
              <Clock x={left + Math.min(now, 19.2) * scale} y={132} now={now} end={19.2} />
              <Runs
                work={died}
                now={now}
                scale={scale}
                left={left}
                y={4}
                lost={{ machine: 1, at: 8 }}
              />
              <g className="red" style={{ opacity: n(between(now, 8, 9)) }}>
                <text className="note strong" x={n(left + 8 * scale + 8)} y={49}>
                  gone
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

/** One machine of four is eight times slower, without and with second copies at the end. */
export function MachineSlow({ children }: Caption) {
  return (
    <Moving
      label="The same work twice, with one machine that is eight times slower. In the first run everyone waits for it and the count takes 32.3 seconds. In the second its last pieces are also given to the others, and it takes 20.2"
      size={[640, 344]}
      narrow={[350, 344]}
      from={12.6}
      draw={(t, narrow) => {
        const at = t % 16;
        const now = 32.4 * clamp(at / 12);
        const left = narrow ? 26 : 84;
        const scale = ((narrow ? 350 : 640) - left) / 32.4;
        const seen = between(at, 0, 0.3) * (1 - between(at, 15, 15.6));
        const name = (i: number) =>
          narrow ? `${i + 1}` : i === 3 ? "the slow one" : `machine ${i + 1}`;
        return (
          <>
            {machines(4, name)}
            {machines(180, name)}
            <g style={{ opacity: n(seen) }}>
              <Clock x={left + Math.min(now, 32.3) * scale} y={132} now={now} end={32.3} />
              <Runs work={slow} now={now} scale={scale} left={left} y={4} />
              <Clock x={left + Math.min(now, 20.2) * scale} y={308} now={now} end={20.2} />
              <Runs work={helped} now={Math.min(now, 20.2)} scale={scale} left={left} y={180} />
            </g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** Two jobs in a row, and every place where the data goes to a disk. */
export function ThroughDisks({ children }: Caption) {
  const steps = ["disk", "map", "disk", "reduce", "disk", "map", "disk", "reduce", "disk"];
  const step = 0.9;
  return (
    <Moving
      label="Two jobs in a row: disk, map, disk, reduce, disk, map, disk, reduce, disk. The data stops at a disk five times"
      size={[640, 44]}
      narrow={[350, 104]}
      from={step * 4.6}
      draw={(t, narrow) => {
        const now = (t / step) % (steps.length + 1.4);
        const rest = 1 - between(now, steps.length + 0.6, steps.length + 1.2);
        const gap = narrow ? 12 : 14;
        const width = (text: string) => (text === "disk" ? 50 : 72);
        let x = 0;
        let y = 5;
        return steps.map((text, i) => {
          if (narrow && i === 4) {
            x = 0;
            y = 65;
          }
          const w = width(text);
          const left = x;
          x += w + gap;
          const disk = text === "disk";
          const here = ease(1 - Math.abs(now - i - 0.5) * 1.2);
          const been = disk ? between(now, i + 0.2, i + 0.7) * rest : 0;
          const last = i === steps.length - 1 || (narrow && i === 3);
          return (
            <g key={i}>
              <Box
                x={left}
                y={y}
                w={w}
                tone={disk ? "blue" : undefined}
                on={disk ? 0.08 + 0.3 * been : 0.12 * here * rest}
              >
                {text}
              </Box>
              {!last && <path className="wire" d={`M${left + w + 2} ${y + 17}h${gap - 4}`} />}
            </g>
          );
        });
      }}
    >
      {children}
    </Moving>
  );
}
