"use client";

import { n, steps, trace, type Caption, type Point } from "./draw";
import { Drawing } from "./Drawing";

/* Blue is what is kept or shared, orange is the piece being made and what is worked out for it. */

/**
 * How much each piece of a small C function looks at the pieces before it, from 0 to 7, the mean over
 * all heads and layers of the model behind the post. One line for each of the pieces 75 to 100.
 */
const looks = [
  "2100110010101101010101001101011110021200111224121111121202211122221113555676",
  "32012110100011000011000111010000101111221112222111212211111212331222234456666",
  "004020013131132300011140211412222100002000101015201112130211223311221233455556",
  "0001200011210111000100001212223120100001000020145101011112013321111011343135576",
  "00301301110011110000013011120122111100111110101334111102021111211111111332654776",
  "110020101111011100001000200110112100101001112231124111100111222211111134434456565",
  "1120000001000100111110101010000000121111122010101022222211121233223213445543452457",
  "10000000001001000111101000000101000111301121101100112221000112333221124346334422376",
  "101000001110011100110010011101010000113011121011101113110101122341311242363344224774",
  "1140100011200212000001201213021101001140101220121011140201112223313111323343443336653",
  "01301000010011100011012010110100000001301101101110110403011222211141113322212342256666",
  "110010000000000001011000110110001001113311111111010112100111112111332122232232321555676",
  "1010000001000001110100101000010000112011121111111011121111111221112211333322321124556666",
  "10000000100000000011100000000100000000101121000100121111000111223110013224223211044465576",
  "001000001010011100100110101201110000013001122011101112110100111230200031243232121434654674",
  "2110000110001100101122111010010100001111011110110011121111111111211111322222221103444544676",
  "11000000100001000011210000000001000011200121000000012201010100112110012222122211034454335776",
  "003010002020021200000120111402211000014000121012101013110100110230200011123223321333453345664",
  "0001210011110111100100002202212110000111010121123010021002112210111100011113114312322222444676",
  "00201200111001110001002012120111200000000020100223001103012010000110000111321124322222234345676",
  "100010100100001001010000100000101112001221001110111101000123012101220112111121111332223344466566",
  "2110000000000000011110111010010110011111120000010012121111110121111111332111121102434343444454467",
  "11000000100001010001100000000000000001300111000000011201000100112110002123121210023344234444633376",
  "002000002020020200000020111402011000014000021012000013010100200020200010123212220213343223434543674",
  "2101101000000000000100111001110110000011010222110100021111111100111210111133322113212222321333325676",
  "11000000101002010000011010010111100111000110131110000101011010011000000011224121011111112212343255675",
];

/** Every row is a piece of text, every point a piece before it. The last row is being made. */
export function Looks() {
  return (
    <Drawing
      label="Rows of points, each row one point longer than the one above, so that the right edge is slanted. The points are of different sizes, large near the edge and scattered further back. The lowest row is orange, all others are grey"
      size={[760, 300]}
      narrow={[340, 330]}
      draw={(narrow) => {
        const shown = narrow ? 42 : 101;
        const [left, right] = narrow ? [8, 330] : [36, 724];
        const [top, low] = narrow ? [14, 300] : [14, 270];
        const x = (column: number) =>
          left + ((right - left) * (column - 101 + shown)) / (shown - 1);
        const y = (row: number) => top + ((low - top) * row) / (looks.length - 1);
        const scale = narrow ? 1.05 : 1;
        const points = (row: number, size: number) =>
          [...looks[row]]
            .map((value, column) =>
              +value === size && column >= 101 - shown ? `M${n(x(column))} ${n(y(row))}h0` : "",
            )
            .join("");
        const last = looks.length - 1;
        return (
          <>
            {[1, 2, 3, 4, 5, 6, 7].map((size) => (
              <path
                key={size}
                className="points"
                d={looks
                  .slice(0, last)
                  .map((_, row) => points(row, size))
                  .join("")}
                style={{ strokeWidth: n((0.7 + size * 1.02) * scale) }}
              />
            ))}
            <g className="orange">
              <path className="thin" d={`M${left} ${low}H${right}`} />
              {[1, 2, 3, 4, 5, 6, 7].map((size) => (
                <path
                  key={size}
                  className="points now"
                  d={points(last, size)}
                  style={{ strokeWidth: n((1.6 + size * 1.3) * scale) }}
                />
              ))}
            </g>
          </>
        );
      }}
    />
  );
}

/** How likely the seven best pieces after `mutex_` are, at three temperatures. */
export function Dice({ children }: Caption) {
  const names = ["unlock", "lock", "init", "irq", "mutex", "set", "dec"];
  const all = [
    { at: "0.5", tone: "blue", odds: [0.9799, 0.0137, 0.0063, 0.0001, 0, 0, 0] },
    { at: "1", tone: undefined, odds: [0.7943, 0.0939, 0.0636, 0.0063, 0.0041, 0.0039, 0.0018] },
    { at: "2", tone: "orange", odds: [0.1324, 0.0455, 0.0375, 0.0118, 0.0095, 0.0093, 0.0063] },
  ];
  return (
    <Drawing
      label="Three falling curves over seven possible next pieces. At temperature 0.5 unlock has 98 percent and the rest almost nothing. At 1 it has 79 percent, lock 9 and init 6. At 2 unlock has 13 percent, and all seven together only a quarter"
      size={[640, 252]}
      narrow={[350, 252]}
      draw={(narrow) => {
        const [left, right, top, base] = [narrow ? 62 : 66, narrow ? 336 : 610, 18, 208];
        const x = (i: number) => left + ((right - left) * i) / 6;
        const y = (share: number) => base - (base - top) * share;
        return (
          <>
            <path className="axis" d={`M${left - 16} ${base}H${right + 10}`} />
            {[0.5, 1].map((share) => (
              <g key={share}>
                <path className="dashed" d={`M${left - 16} ${n(y(share))}H${right + 10}`} />
                <text className="note" x={0} y={n(y(share) + 5)}>
                  {share * 100}%
                </text>
              </g>
            ))}
            {names.map((name, i) => (
              <text
                key={name}
                className="code"
                x={n(x(i))}
                y={base + 24 + (narrow && i % 2 ? 17 : 0)}
                textAnchor="middle"
              >
                {name}
              </text>
            ))}
            {all.map(({ at, tone, odds }) => (
              <g key={at} className={tone}>
                <path className="line" d={trace(odds.map((share, i): Point => [x(i), y(share)]))} />
                {odds.map((share, i) => (
                  <circle key={i} className="cut" cx={n(x(i))} cy={n(y(share))} r={i ? 3.6 : 5.5} />
                ))}
                <text
                  className="note strong halo"
                  x={n(x(0) + (at === "1" ? -22 : 13))}
                  y={n(y(odds[0]) + (at === "2" ? -9 : at === "1" ? 11 : 5))}
                >
                  {at}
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

/** Milliseconds for one piece, every 50 pieces, working everything out again or keeping it. */
const again = [
  3.26, 4.72, 6.86, 9.17, 10.54, 11.85, 13.6, 14.92, 16.37, 18.54, 19.11, 20.69, 22.0, 23.81,
];
const kept = [1.51, 1.6, 1.62, 1.68, 1.75, 1.7, 1.72, 1.76, 1.7, 1.63, 1.8, 1.8, 1.8, 1.83];

export function KeepIt({ children }: Caption) {
  return (
    <Drawing
      label="Two lines against the length of the text. Without keeping anything, one more piece takes 3 milliseconds at the start and 24 after 650 pieces, in a straight line. With everything kept it stays at a little under 2"
      size={[640, 252]}
      narrow={[350, 252]}
      draw={(narrow) => {
        const [left, right, top, base] = [8, narrow ? 336 : 616, 20, 212];
        const x = (i: number) => left + ((right - left) * i) / 13;
        const y = (ms: number) => base - ((base - top) * ms) / 25;
        const line = (values: number[]) => values.map((value, i): Point => [x(i), y(value)]);
        return (
          <>
            <path
              className="axis"
              d={`M${left} ${base}H${right + 8}M${left} ${base}V${top - 10}`}
            />
            {again.map((value, i) => (
              <path key={i} className="thin" d={`M${n(x(i))} ${n(y(value))}V${n(y(kept[i]))}`} />
            ))}
            {[
              { values: again, tone: "orange", name: "24 ms", up: -14 },
              { values: kept, tone: "blue", name: "1.8 ms", up: -14 },
            ].map(({ values, tone, name, up }) => (
              <g key={tone} className={tone}>
                <path className="line" d={trace(line(values))} />
                {line(values).map(([px, py], i) => (
                  <circle key={i} className="cut" cx={n(px)} cy={n(py)} r={i === 13 ? 6 : 3.6} />
                ))}
                <text
                  className="note strong halo"
                  x={n(x(13))}
                  y={n(y(values[13]) + up)}
                  textAnchor="end"
                >
                  {name}
                </text>
              </g>
            ))}
            {[0, 200, 400, 600].map((pieces) => (
              <text
                key={pieces}
                className="note"
                x={n(x(pieces / 50))}
                y={base + 24}
                textAnchor={pieces ? "middle" : "start"}
              >
                {pieces ? pieces : "0 pieces"}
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

/** Size of the file in MB, and pieces a second. */
const speeds: Point[] = [
  [23, 689.9],
  [109, 325.1],
  [420, 93.9],
  [1384, 34.8],
  [2852, 17.6],
];

export function Carry({ children }: Caption) {
  return (
    <Drawing
      label="Pieces per second against the size of the model, on doubling scales. 23 MB gives 690 a second, 109 MB 325, 420 MB 94, 1.4 GB 35 and 2.9 GB 18. The last four lie close to a straight falling line, 50 gigabytes a second divided by the size"
      size={[640, 280]}
      narrow={[350, 280]}
      draw={(narrow) => {
        const [left, right, top, base] = [8, narrow ? 332 : 600, 20, 238];
        const [low, high] = [Math.log2(16), Math.log2(4096)];
        const x = (mb: number) => left + ((right - left) * (Math.log2(mb) - low)) / (high - low);
        const y = (rate: number) =>
          base -
          ((base - top) * (Math.log2(rate) - Math.log2(8))) / (Math.log2(1024) - Math.log2(8));
        const law = (mb: number): Point => [x(mb), y(50000 / mb)];
        return (
          <>
            <path
              className="axis"
              d={`M${left} ${base}H${right + 16}M${left} ${base}V${top - 10}`}
            />
            {steps(5, 12, 8).map((power) => (
              <path key={power} className="axis" d={`M${n(x(2 ** power))} ${base - 3}v6`} />
            ))}
            {steps(3, 10, 8).map((power) => (
              <path key={power} className="axis" d={`M${left - 3} ${n(y(2 ** power))}h6`} />
            ))}
            <path className="dashed" d={trace([law(96), law(4096)])} />
            <g className="blue">
              {speeds.map(([mb, rate]) => (
                <g key={mb}>
                  <circle className="cut" cx={n(x(mb))} cy={n(y(rate))} r={6} />
                  <text className="note strong halo" x={n(x(mb) + 12)} y={n(y(rate) - 7)}>
                    {Math.round(rate)}
                    {mb === 23 ? " a second" : ""}
                  </text>
                </g>
              ))}
            </g>
            {[
              [32, "32 MB"],
              [256, "256"],
              [1024, "1 GB"],
              [4096, "4"],
            ].map(([mb, name]) => (
              <text key={mb} className="note" x={n(x(+mb))} y={base + 24} textAnchor="middle">
                {name}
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

/** Loss on code the model has not seen, by bits for each number. */
export function Bits({ children }: Caption) {
  const loss: [string, number][] = [
    ["32", 2.025],
    ["8", 2.024],
    ["6", 2.026],
    ["5", 2.027],
    ["4", 2.039],
    ["3", 2.121],
    ["2", 3.601],
  ];
  return (
    <Drawing
      label="A line that stays flat at about 2.03 from 32 bits down to 4, rises a little to 2.12 at 3 bits and jumps to 3.6 at 2 bits"
      size={[640, 232]}
      narrow={[350, 232]}
      draw={(narrow) => {
        const [left, right, top, base] = [narrow ? 14 : 24, narrow ? 330 : 600, 24, 192];
        const x = (i: number) => left + ((right - left) * i) / 6;
        const y = (value: number) => base - 20 - ((base - 20 - top) * (value - 2.024)) / 1.6;
        const points = loss.map(([, value], i): Point => [x(i), y(value)]);
        return (
          <>
            <path className="axis" d={`M${left - 6} ${base}H${right + 16}`} />
            <path className="dashed" d={`M${left} ${n(y(2.025))}H${right + 16}`} />
            <path className="line" d={trace(points.slice(0, 5))} />
            <g className="red">
              <path className="line" d={trace(points.slice(4))} />
              {points.slice(5).map(([px, py], i) => (
                <circle key={i} className="cut" cx={n(px)} cy={n(py)} r={i ? 6 : 4.5} />
              ))}
              <text className="note strong" x={n(x(6) - 14)} y={n(y(3.601) + 5)} textAnchor="end">
                3.60
              </text>
            </g>
            {points.slice(0, 5).map(([px, py], i) => (
              <circle key={i} className="cut" cx={n(px)} cy={n(py)} r={4.5} />
            ))}
            <text className="note strong" x={n(x(0))} y={n(y(2.025) - 14)}>
              2.03
            </text>
            <text className="note strong" x={n(x(4))} y={n(y(2.039) - 14)} textAnchor="middle">
              2.04
            </text>
            {loss.map(([bits], i) => (
              <text key={bits} className="note" x={n(x(i))} y={base + 24} textAnchor="middle">
                {i === 0 && !narrow ? "32 bits" : bits}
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

/** Milliseconds for one piece each, by how many people share the way through the model. */
export function Together({ children }: Caption) {
  const measured: Point[] = [
    [1, 13.5],
    [2, 16],
    [4, 24.5],
    [8, 27.1],
    [16, 42.1],
    [32, 41.7],
    [64, 59.1],
  ];
  return (
    <Drawing
      label="Milliseconds for one piece each against the number of people. Together it takes 13.5 for one person and 59 for 64. One after the other it would climb steeply and be 864 for 64"
      size={[640, 252]}
      narrow={[350, 252]}
      draw={(narrow) => {
        const [left, right, top, base] = [8, narrow ? 332 : 600, 20, 212];
        const x = (people: number) => left + ((right - left) * people) / 64;
        const y = (ms: number) => base - ((base - top) * ms) / 200;
        return (
          <>
            <path
              className="axis"
              d={`M${left} ${base}H${right + 16}M${left} ${base}V${top - 10}`}
            />
            <path
              className="dashed"
              d={trace([
                [x(1), y(13.5)],
                [x(15), y(13.5 * 15)],
              ])}
            />
            <text className="note" x={n(x(15) + 12)} y={top + 6}>
              one after the other
            </text>
            <g className="blue">
              <path className="line" d={trace(measured.map(([p, ms]) => [x(p), y(ms)]))} />
              {measured.map(([people, ms]) => (
                <circle
                  key={people}
                  className="cut"
                  cx={n(x(people))}
                  cy={n(y(ms))}
                  r={people === 64 ? 6 : 4}
                />
              ))}
              <text className="note strong" x={n(x(64))} y={n(y(59.1) - 16)} textAnchor="end">
                together: 59 ms
              </text>
            </g>
            {[1, 16, 32, 64].map((people) => (
              <text
                key={people}
                className="note"
                x={n(x(people))}
                y={base + 24}
                textAnchor={people === 64 ? "end" : "middle"}
              >
                {people === 64 ? "64 people" : people}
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

/** How many pieces each time through the model gave, in one real run with guesses. */
const gave = [
  1, 7, 1, 2, 1, 1, 4, 1, 7, 7, 7, 7, 7, 7, 7, 7, 6, 1, 2, 1, 1, 1, 1, 1, 1, 1, 5, 3, 7,
];

export function Guess({ children }: Caption) {
  return (
    <Drawing
      label="Two axes with arcs, from piece to piece. On top a hundred small equal arcs, one for each piece. Below there are fewer, and many of them span seven pieces at once"
      size={[640, 186]}
      narrow={[350, 186]}
      draw={(narrow) => {
        const [left, right] = narrow ? [4, 346] : [4, 636];
        const last = 100;
        const x = (piece: number) => left + ((right - left) * piece) / last;
        const arc = (from: number, to: number, y: number) => {
          const high = (x(to) - x(from)) * 0.95;
          const [a, b] = [x(from), x(to)];
          return `M${n(a)} ${y}C${n(a)} ${n(y - high)} ${n(b)} ${n(y - high)} ${n(b)} ${y}`;
        };
        const ends = gave.reduce<number[]>(
          (all, count) => [...all, all[all.length - 1] + count],
          [0],
        );
        const shown = ends.map((end) => Math.min(end, last));
        return (
          <>
            <text className="note" x={left} y={24}>
              one at a time: 100
            </text>
            <path className="axis" d={`M${left} 56H${right}`} />
            <path
              className="thin"
              d={steps(0, last - 1, last)
                .map((i) => arc(i, i + 1, 56))
                .join("")}
            />
            <path className="axis" d={`M${left} 162H${right}`} />
            <g className="orange">
              <text className="note strong" x={left} y={108}>
                with a guess: {gave.length}
              </text>
              <path
                className="line"
                d={gave.map((_, i) => arc(shown[i], shown[i + 1], 162)).join("")}
              />
              {shown.map((end, i) => (
                <circle key={i} cx={n(x(end))} cy={162} r={2.4} />
              ))}
            </g>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}
