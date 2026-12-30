"use client";

import {
  bend,
  between,
  chance,
  n,
  on,
  path,
  steps,
  trace,
  type Bend,
  type Caption,
  type Point,
} from "./draw";
import { Bent, Drawing, Mono, Symbol } from "./Drawing";
import { Moving } from "./Moving";

/* Three colours, the same thing each time: orange is the program, blue is the count it keeps, red
   is what the kernel refuses. Everything else is ink and grey. */

const IFS = 6;

/** Six ifs in a row, and every way through them. One way is marked, and one is refused. */
export function EveryWay() {
  return (
    <Drawing
      label="One line comes in from the left and splits in two, six times in a row, until 64 thin lines fill the height of the picture. One way through is marked in orange. Another ends early, at a red point"
      size={[760, 300]}
      narrow={[340, 330]}
      draw={(narrow) => {
        const [left, right] = narrow ? [14, 304] : [34, 692];
        const [top, low] = narrow ? [8, 268] : [8, 238];
        const ground = low + 26;
        const x = (level: number) => left + ((right - left) * level) / (IFS + 0.55);
        const y = (level: number, i: number) => top + ((low - top) * (i + 0.5)) / 2 ** level;
        const piece = (level: number, i: number) =>
          bend([x(level), y(level, i)], [x(level + 1), y(level + 1, i * 2)]);
        const other = (level: number, i: number) =>
          bend([x(level), y(level, i)], [x(level + 1), y(level + 1, i * 2 + 1)]);
        // The way that is refused, at its fourth if.
        const [stopLevel, stop] = [4, 3];
        const cut = (level: number, i: number) =>
          level >= stopLevel && i >> (level - stopLevel) === stop;
        const marked = 43;
        const at = (level: number) => marked >> (IFS - level);
        const way = steps(1, IFS, IFS).map((level) =>
          bend([x(level - 1), y(level - 1, at(level - 1))], [x(level), y(level, at(level))]),
        );
        const end: Point = [right, y(IFS, marked)];
        return (
          <>
            {steps(0, IFS - 1, IFS).map((level) => {
              const lines = steps(0, 2 ** level - 1, 2 ** level || 1)
                .map((i) => (level ? i : 0))
                .filter((i) => !cut(level, i));
              return (
                <path
                  key={level}
                  className="thin"
                  d={lines.map((i) => path(piece(level, i)) + path(other(level, i))).join("")}
                />
              );
            })}
            <path
              className="thin"
              d={steps(0, 2 ** IFS - 1, 2 ** IFS)
                .filter((i) => !cut(IFS, i))
                .map((i) => `M${n(x(IFS))} ${n(y(IFS, i))}H${right}`)
                .join("")}
            />
            <g className="red">
              <path
                className="line"
                d={path(
                  bend(
                    [x(stopLevel - 1), y(stopLevel - 1, stop >> 1)],
                    [x(stopLevel), y(stopLevel, stop)],
                  ),
                )}
              />
              <circle className="cut" cx={n(x(stopLevel))} cy={n(y(stopLevel, stop))} r={5} />
            </g>
            <g className="orange">
              <path
                className="line"
                d={way.map(path).join("") + `M${n(x(IFS))} ${n(end[1])}H${right}`}
              />
              {way.map((one, i) => (
                <circle key={i} cx={n(one[0][0])} cy={n(one[0][1])} r={2.6} />
              ))}
              <circle className="cut" cx={right} cy={n(end[1])} r={6} />
            </g>
            <path className="axis" d={`M${left} ${ground}H${right}`} />
            {steps(1, IFS, IFS).map((level) => (
              <path key={level} className="axis" d={`M${n(x(level - 1))} ${ground - 4}v8`} />
            ))}
            {[0, 1, 2].map((level) => (
              <text
                key={level}
                className="note"
                x={n(x(level))}
                y={ground + 21}
                textAnchor="middle"
              >
                {level + 1}
              </text>
            ))}
            <Symbol x={right} y={ground + 22} end="end">
              n
            </Symbol>
            <Symbol x={right + (narrow ? 10 : 14)} y={(top + low) / 2 + 6}>
              2ⁿ
            </Symbol>
          </>
        );
      }}
    />
  );
}

/** The same opens twice, along time: each one sent out, or added up where it happens. */
export function CopyOrCount({ children }: Caption) {
  return (
    <Drawing
      label="Two times the same row of points along time, one for each open, below a dashed border. On the left a curve goes from every point up over the border to your program. On the right they all bend into one line, which stays below the border and crosses it once, at the end"
      size={[640, 190]}
      narrow={[350, 380]}
      draw={(narrow) => {
        const wide = narrow ? 336 : 292;
        const many = 13;
        const [out, border, count, low] = [40, 92, 122, 160];
        return [0, 1].map((side) => {
          const left = narrow ? 4 : side * (640 - wide - 6);
          const x = (i: number) => left + 4 + i * ((wide - 146) / (many - 1)) + chance(i + 3) * 9;
          const last = x(many - 1) + 26;
          return (
            <g key={side} transform={narrow && side ? "translate(0 196)" : undefined}>
              <path className="dashed" d={`M${n(left)} ${border}H${n(left + wide)}`} />
              <text className="note" x={n(left)} y={16}>
                {side ? "the number goes out" : "every open goes out"}
              </text>
              <text className="note halo" x={n(left + wide)} y={border - 8} textAnchor="end">
                your program
              </text>
              <text className="note halo" x={n(left + wide)} y={border + 19} textAnchor="end">
                kernel
              </text>
              {steps(0, many - 1, many).map((i) => (
                <g key={i}>
                  {side ? (
                    <path
                      className="thin"
                      d={`M${n(x(i))} ${low}C${n(x(i))} ${count + 12} ${n(x(i) + 6)} ${count} ${n(x(i) + 24)} ${count}`}
                    />
                  ) : (
                    <Bent curve={bend([x(i), low], [x(i) + 20, out], true)} thin />
                  )}
                  <circle cx={n(x(i))} cy={low} r={2.4} />
                </g>
              ))}
              {side === 1 && (
                <g className="blue">
                  <path className="line" d={`M${n(x(0) + 24)} ${count}H${n(last)}`} />
                  <Bent
                    curve={[
                      [last, count],
                      [last + 22, count],
                      [last + 22, out + 40],
                      [last + 24, out],
                    ]}
                  />
                </g>
              )}
            </g>
          );
        });
      }}
    >
      {children}
    </Drawing>
  );
}

/** One open, drawn along time: out of Python into the kernel, through the counter, and back. */
export function OnTheWay({ children }: Caption) {
  return (
    <Drawing
      label="A line along time. It starts on the upper level, Python, drops into the kernel at openat, passes through count_opens, which is marked, then opens the file, and climbs back up to Python"
      size={[640, 168]}
      narrow={[350, 168]}
      draw={(narrow) => {
        const width = narrow ? 350 : 640;
        const [high, low] = [40, 112];
        const x = (share: number) => share * width;
        const [down, from, to, up] = narrow ? [0.15, 0.29, 0.53, 0.86] : [0.2, 0.32, 0.5, 0.78];
        const slope = narrow ? 0.12 : 0.1;
        return (
          <>
            <path className="dashed" d={`M0 ${(high + low) / 2}H${width}`} />
            <text className="note halo" x={0} y={(high + low) / 2 + 20}>
              kernel
            </text>
            <path
              className="line"
              d={`M0 ${high}H${n(x(down))}${path(bend([x(down), high], [x(down + slope), low]))}H${n(x(up - slope))}${path(bend([x(up - slope), low], [x(up), high]))}H${width}`}
            />
            <text className="note" x={0} y={high - 14}>
              Python
            </text>
            <text className="note" x={width} y={high - 14} textAnchor="end">
              Python
            </text>
            <Mono x={x(down) + 8} y={high - 14}>
              openat
            </Mono>
            <g className="orange">
              <path className="line strong-line" d={`M${n(x(from))} ${low}H${n(x(to))}`} />
              <circle className="cut" cx={n(x(from))} cy={low} r={5} />
              <circle className="cut" cx={n(x(to))} cy={low} r={5} />
              <Mono x={x((from + to) / 2)} y={low + 30} end="middle">
                count_opens
              </Mono>
            </g>
            <text
              className="note"
              x={n(x((to + up) / 2 - (narrow ? 0 : 0.02)))}
              y={low + 29}
              textAnchor="middle"
            >
              open the file
            </text>
            <path className="axis" d={`M0 162H${width}`} />
            <Symbol x={width} y={155} end="end" className="soft">
              t
            </Symbol>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}

/** One real instruction, byte by byte, and which part of it each byte says. */
export function EightBytes({ children }: Caption) {
  const bytes = ["63", "0a", "fc", "ff", "00", "00", "00", "00"];
  const line = "*(u32 *)(r10 - 4) = r0";
  return (
    <Drawing
      label="The eight bytes 63 0a fc ff 00 00 00 00 with curves up to the instruction they stand for. 63 is the store of 32 bits, 0a names the two registers r10 and r0, fc ff is the offset, minus 4, and the last four are a constant that isn't used"
      size={[640, 190]}
      narrow={[350, 190]}
      draw={(narrow) => {
        const width = narrow ? 350 : 640;
        const letter = narrow ? 9.6 : 12;
        const first = (width - line.length * letter) / 2;
        const over = (from: number, to: number): Point => [first + ((from + to) / 2) * letter, 34];
        const pitch = narrow ? 41 : 62;
        const x = (i: number) => width / 2 + (i - 3.5) * pitch;
        const y = 128;
        const parts = [
          { bytes: [0, 0], to: [over(0, 7)], says: "store" },
          {
            bytes: [1, 1],
            to: [over(9, 12), over(20, 22)],
            tone: "orange",
            says: narrow ? "" : "registers",
          },
          { bytes: [2, 3], to: [over(13, 16)], says: "0xFFFC is −4" },
          { bytes: [4, 7], to: [], says: "a constant, not used here" },
        ];
        return (
          <>
            <Mono x={width / 2} y={22} end="middle" wide={line.length * letter}>
              {line}
            </Mono>
            {parts.map(({ bytes: [from, to], to: ends, says, tone }) => {
              const middle = (x(from) + x(to)) / 2;
              return (
                <g key={from} className={tone}>
                  {ends.map((end, i) => (
                    <Bent key={i} curve={bend([middle, y - 22], end, true)} thin={!tone} />
                  ))}
                  {to > from && (
                    <path className="axis" d={`M${n(x(from) - 12)} ${y + 12}H${n(x(to) + 12)}`} />
                  )}
                  <text className="note" x={n(middle)} y={y + 36} textAnchor="middle">
                    {says}
                  </text>
                </g>
              );
            })}
            {bytes.map((byte, i) => (
              <g key={i} className={i === 1 ? "orange" : i > 3 ? "soft-group" : undefined}>
                <Mono x={x(i)} y={y} end="middle">
                  {byte}
                </Mono>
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

/** What r0 can be after each instruction, as a piece of the line of all 64-bit numbers. */
export function Refused({ children }: Caption) {
  const rows: { code: string; from?: number; to?: number; points?: number[]; tone?: string }[] = [
    { code: "call get_current_pid_tgid", from: 0, to: 64 },
    { code: "r0 >>= 32", from: 0, to: 32 },
    { code: "call map_lookup_elem", points: [0, 64], tone: "blue" },
    { code: "*r0 += 1", points: [0], tone: "red" },
  ];
  return (
    <Drawing
      label="Four instructions, and beside each a line of all the numbers a register can hold, from 0 to two to the 64. After the first call r0 can be anywhere on it. After the shift it lies below two to the 32. After the lookup it is one of two points: 0, or the address of a count. The last instruction would write to that 0, and it is refused"
      size={[640, 216]}
      narrow={[350, 300]}
      draw={(narrow) => {
        const [left, right] = narrow ? [8, 342] : [286, 628];
        const row = narrow ? 66 : 44;
        const y = (i: number) => (narrow ? 44 : 24) + i * row;
        const x = (bits: number) => left + ((right - left) * bits) / 64;
        const base = y(3) + (narrow ? 28 : 30);
        return (
          <>
            {[0, 32, 64].map((bits) => (
              <path key={bits} className="faint" d={`M${n(x(bits))} ${y(0) - 10}V${base}`} />
            ))}
            {rows.map(({ code, from, to, points, tone }, i) => (
              <g key={code} className={tone === "red" ? tone : undefined}>
                <Mono x={narrow ? left : 0} y={narrow ? y(i) - 18 : y(i) + 5} halo>
                  {code}
                </Mono>
                <path className="axis" d={`M${left} ${y(i)}H${right}`} />
                {to && (
                  <>
                    <path className="line strong-line" d={`M${n(x(from!))} ${y(i)}H${n(x(to))}`} />
                    <circle className="cut" cx={n(x(from!))} cy={y(i)} r={5} />
                    <circle className="cut" cx={n(x(to))} cy={y(i)} r={5} />
                  </>
                )}
                {points?.map((bits) => (
                  <g key={bits} className={bits ? "blue" : undefined}>
                    <circle className="cut" cx={n(x(bits))} cy={y(i)} r={6} />
                    {bits > 0 && (
                      <text
                        className="note strong halo"
                        x={n(x(bits) - 14)}
                        y={y(i) + (narrow ? 19 : -8)}
                        textAnchor="end"
                      >
                        a count
                      </text>
                    )}
                    {!bits && (
                      <text
                        className="note strong halo"
                        x={n(x(0) + 14)}
                        y={y(i) + (narrow ? 19 : -8)}
                      >
                        {tone === "red" ? "refused" : "nothing, or"}
                      </text>
                    )}
                  </g>
                ))}
              </g>
            ))}
            {["0", "2³²", "2⁶⁴"].map((name, i) => (
              <text
                key={name}
                className="note"
                x={n(x(i * 32))}
                y={base + 18}
                textAnchor={i === 1 ? "middle" : i ? "end" : "start"}
              >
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

/** Part of a curve, from its start. */
const some = (curve: Bend, share: number) =>
  share <= 0 ? "" : trace(steps(0, share, 30).map((s) => on(curve, s)));

/** The verifier walks one side of the if to the end, comes back, and walks the other. */
export function TwoWays({ children }: Caption) {
  return (
    <Moving
      label="A line that splits in two at the if and comes together at the exit. On the upper side r0 is nothing and a 1 is stored. On the lower side r0 is a count and 1 is added. A point walks the upper side to the end, goes back to the if, and walks the lower side"
      size={[640, 212]}
      narrow={[350, 212]}
      once={6.6}
      draw={(t, narrow) => {
        const middle = 106;
        const arm = 62;
        const [start, split, a, b, join, end] = narrow
          ? [6, 66, 142, 212, 288, 344]
          : [10, 150, 262, 408, 520, 630];
        /** Both sides, each a curve out, a stretch, and a curve back in. */
        const side = (way: number) => [
          bend([split, middle], [a, middle + way * arm]),
          bend([a, middle + way * arm], [b, middle + way * arm]),
          bend([b, middle + way * arm], [join, middle]),
          bend([join, middle], [end, middle]),
        ];
        const lead = bend([start, middle], [split, middle]);
        const [first, second] = [side(-1), side(1)];
        /** How much of a side is behind the point, spread over its pieces by their length. */
        const share = [0.3, 0.27, 0.3, 0.13];
        const walked = (sides: Bend[], done: number) => {
          let left = done;
          let d = "";
          let spot = sides[0][0];
          sides.forEach((curve, i) => {
            const here = Math.min(1, Math.max(0, left / share[i]));
            left -= share[i];
            if (here <= 0) return;
            d += some(curve, here);
            spot = on(curve, here);
          });
          return { d, spot };
        };
        const enter = between(t, 0.3, 1.3);
        const out = between(t, 1.2, 3.1);
        const back = between(t, 3.3, 4.5);
        const down = between(t, 4.4, 6.3);
        const up = walked(first, out);
        const low = walked(second, down);
        const spot = down
          ? low.spot
          : back
            ? walked(first, 1 - back).spot
            : out
              ? up.spot
              : on(lead, enter);
        const names = [
          {
            y: middle - arm,
            r0: "nothing",
            does: "store a 1",
            tone: undefined,
            seen: between(t, 1.7, 2.3),
          },
          {
            y: middle + arm,
            r0: "a count",
            does: "add 1",
            tone: "blue",
            seen: between(t, 4.9, 5.5),
          },
        ];
        return (
          <>
            <path
              className="faint"
              d={path(lead) + first.map(path).join("") + second.map(path).join("")}
            />
            <path className="line" d={some(lead, enter)} />
            <path className="line" d={up.d} />
            <g className="blue">
              <path className="line" d={low.d} />
            </g>
            {names.map(({ y, r0, does, tone, seen }) => (
              <g key={r0} className={tone} style={{ opacity: n(0.5 + 0.5 * seen) }}>
                <text className="word" x={(a + b) / 2} y={y - 12} textAnchor="middle">
                  <tspan className="soft">r0 is </tspan>
                  {r0}
                </text>
                <text className="note" x={(a + b) / 2} y={y + 24} textAnchor="middle">
                  {does}
                </text>
              </g>
            ))}
            {!narrow && (
              <text className="note" x={start} y={middle - 14}>
                a count, or nothing
              </text>
            )}
            <Mono x={split} y={middle + 28} end="middle">
              if
            </Mono>
            <circle className="cut" cx={split} cy={middle} r={4.5} />
            <text className="note" x={end} y={middle - 14} textAnchor="end">
              exit
            </text>
            <circle className="cut" cx={n(spot[0])} cy={n(spot[1])} r={6.5} />
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** Instructions the verifier walked for programs with 1 to 18 ifs, measured on Linux 6.18. */
const remembers = [
  10, 22, 46, 94, 190, 382, 766, 1534, 3070, 6142, 12286, 24574, 49150, 98302, 196606, 393214,
  786430, 1000001,
];
const forgets = [
  8, 15, 20, 28, 43, 40, 48, 71, 60, 68, 99, 80, 88, 127, 100, 108, 155, 120, 128, 183, 140, 148,
  211, 160, 168, 239, 180, 188, 267, 200,
];

export function Doubling({ children }: Caption) {
  return (
    <Drawing
      label="A plot of instructions walked against the number of ifs. A program that remembers every if needs twice the work for each one more, 786,430 at seventeen, and passes the limit of one million at eighteen. A program that forgets needs two hundred at thirty"
      size={[640, 296]}
      narrow={[350, 296]}
      draw={(narrow) => {
        const [left, right, top, base] = [6, narrow ? 342 : 628, 36, 256];
        const x = (ifs: number) => left + ((right - left) * (ifs - 1)) / 29;
        const y = (value: number) => base - ((base - top) * Math.min(value, 1e6)) / 1e6;
        const points = (values: number[]) => values.map((v, i): Point => [x(i + 1), y(v)]);
        return (
          <>
            <path className="axis" d={`M${left} ${base}H${right}`} />
            <path className="dashed" d={`M${left} ${top}H${right}`} />
            <text className="note" x={right} y={top - 12} textAnchor="end">
              the limit, 1,000,000 instructions
            </text>
            {[1, 10, 20, 30].map((ifs) => (
              <text
                key={ifs}
                className="note"
                x={n(x(ifs))}
                y={base + 24}
                textAnchor={ifs === 1 ? "start" : ifs === 30 ? "end" : "middle"}
              >
                {ifs === 1 ? "1 if" : ifs}
              </text>
            ))}
            <path className="line" d={trace(points(forgets))} />
            {points(forgets).map(([px, py], i) => (
              <circle key={i} cx={n(px)} cy={n(py)} r={2} />
            ))}
            <text className="note strong" x={right} y={base - 14} textAnchor="end">
              forgets: 200
            </text>
            <g className="red">
              <path className="line" d={trace(points(remembers))} />
              {points(remembers).map(([px, py], i) => (
                <circle key={i} cx={n(px)} cy={n(py)} r={2} />
              ))}
              <circle className="cut" cx={n(x(18))} cy={n(y(1e6))} r={6} />
              <text className="note strong" x={n(x(17) - 14)} y={n(y(786430) + 5)} textAnchor="end">
                remembers: 786,430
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

/** Three instructions of the counter, and what this machine's processor got for them. */
export function ToMachineCode({ children }: Caption) {
  // Where r0 and r6 stand in each line, and where their registers stand in the line below.
  const pairs = [
    { from: "r0 >>= 32", to: "shr rax, 32", links: [{ a: [0, 2], b: [4, 7], tone: "orange" }] },
    { from: "r6 = 1", to: "mov ebx, 1", links: [{ a: [0, 2], b: [4, 7], tone: "blue" }] },
    {
      from: "lock *(u64 *)r0 += r6",
      to: "lock add [rax], rbx",
      links: [
        { a: [13, 15], b: [10, 13], tone: "orange" },
        { a: [19, 21], b: [16, 19], tone: "blue" },
      ],
    },
  ];
  return (
    <Drawing
      label="Three eBPF instructions and under each the one x86 instruction it became. Curves run from r0 down to rax, and from r6 down to rbx"
      size={[640, 138]}
      narrow={[350, 330]}
      draw={(narrow) => {
        const letter = 8.1;
        const middles = narrow ? [175, 175, 175] : [84, 258, 510];
        return pairs.map(({ from, to, links }, i) => {
          const top = narrow ? 18 + i * 116 : 26;
          const low = top + (narrow ? 66 : 86);
          const spot = (text: string, [a, b]: number[], y: number): Point => [
            middles[i] + ((a + b) / 2 - text.length / 2) * letter,
            y,
          ];
          return (
            <g key={from}>
              {links.map(({ a, b, tone }) => (
                <g key={tone} className={tone}>
                  <Bent curve={bend(spot(from, a, top + 9), spot(to, b, low - 16), true)} />
                </g>
              ))}
              <Mono
                x={middles[i]}
                y={top}
                end="middle"
                lit={links.map(({ a, tone }) => [a[0], a[1], tone])}
              >
                {from}
              </Mono>
              <Mono
                x={middles[i]}
                y={low}
                end="middle"
                lit={links.map(({ b, tone }) => [b[0], b[1], tone])}
              >
                {to}
              </Mono>
            </g>
          );
        });
      }}
    >
      {children}
    </Drawing>
  );
}

/** Processes started, against processes that are in the table. */
export function FullTable({ children }: Caption) {
  return (
    <Drawing
      label="A plot of how many processes are in the table against how many were started. The line climbs one for one until 1,024 and then stays flat. A dashed red line goes on climbing: those processes aren't counted"
      size={[640, 268]}
      narrow={[350, 268]}
      draw={(narrow) => {
        const [left, right, top, base] = [6, narrow ? 342 : 628, 18, 228];
        const most = 1500;
        const x = (started: number) => left + ((right - left) * started) / most;
        const y = (counted: number) => base - ((base - top) * counted) / most;
        return (
          <>
            <path className="axis" d={`M${left} ${base}H${right}`} />
            <path className="dashed" d={`M${n(x(1024))} ${n(y(1024))}V${base}`} />
            <path className="dashed" d={`M${left} ${n(y(1024))}H${n(x(1024))}`} />
            <g className="red">
              {steps(1056, 1472, 14).map((at) => (
                <path key={at} className="thin" d={`M${n(x(at))} ${n(y(1024))}V${n(y(at))}`} />
              ))}
              <path
                className="line broken"
                d={trace([
                  [x(1024), y(1024)],
                  [x(most), y(most)],
                ])}
              />
              <text className="note strong halo" x={n(x(1220))} y={n(y(1380))} textAnchor="end">
                never counted
              </text>
            </g>
            <g className="blue">
              <path
                className="line"
                d={trace([
                  [x(0), y(0)],
                  [x(1024), y(1024)],
                  [x(most), y(1024)],
                ])}
              />
              <circle className="cut" cx={n(x(1024))} cy={n(y(1024))} r={6} />
              <text className="note strong" x={right} y={n(y(1024) + 24)} textAnchor="end">
                in the table
              </text>
            </g>
            <text className="note" x={left} y={n(y(1024) - 10)}>
              1,024
            </text>
            <text className="note" x={n(x(1024))} y={base + 24} textAnchor="middle">
              1,024
            </text>
            <text className="note" x={right} y={base + 24} textAnchor="end">
              started
            </text>
          </>
        );
      }}
    >
      {children}
    </Drawing>
  );
}
