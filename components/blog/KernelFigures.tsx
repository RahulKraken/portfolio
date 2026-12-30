"use client";

import { along, between, clamp, ease, n, type Caption } from "./draw";
import { Moving } from "./Moving";

/* Three colours, the same thing each time: orange is the program, blue is the count it keeps, red
   is what the kernel refuses. Everything else is ink and grey. */

type Point = [number, number];

/** A word in a thin box, the way every drawing here shows a thing. */
function Box({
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

/** The memory of a machine, eight bytes to a square, and the few squares a program may touch. */
export function KernelMemory() {
  const cell = 20;
  const layout = (narrow: boolean) => {
    const cols = narrow ? 17 : 38;
    const rows = narrow ? 21 : 15;
    // 512 bytes of its own, and eight counts in the table.
    const own = { x: narrow ? 2 : 5, y: 3, w: 8, h: 8 };
    const table = { x: narrow ? 13 : 24, y: narrow ? 13 : 4, w: 1, h: 8 };
    const at = (x: number, y: number): Point => [x * cell + 10, y * cell + 10];
    return {
      cols,
      rows,
      own,
      table,
      // Where the program reaches, in order. The last reach is outside.
      stops: [
        { to: at(own.x + 7, own.y + 7), own: 0 },
        { to: at(table.x, table.y + 2), count: 2 },
        { to: at(own.x + 6, own.y + 7), own: 1 },
        { to: at(table.x, table.y + 5), count: 5 },
        { to: at(own.x + 7, own.y + 7), own: 0 },
        { to: at(table.x, table.y + 2), count: 2 },
        { to: at(narrow ? 5 : 32, narrow ? 17 : 11) },
      ] as { to: Point; own?: number; count?: number }[],
    };
  };
  const step = 1.15;

  return (
    <Moving
      label="A grid of kernel memory. A program moves between a patch of its own and a short table. When it reaches for any other square, that square turns red and the program is sent back"
      size={[760, 300]}
      narrow={[340, 420]}
      from={step * 6.75}
      draw={(t, narrow) => {
        const { cols, rows, own, table, stops } = layout(narrow);
        const cycle = step * (stops.length + 1.6);
        const now = (t % cycle) / step;
        const i = Math.min(stops.length - 1, Math.floor(now));
        const walk = between(now - i, 0, 0.62);
        const start = stops[0].to;
        const from = i ? stops[i - 1].to : start;
        const refused = between(now, stops.length - 0.42, stops.length - 0.15);
        const back = between(now, stops.length + 0.7, stops.length + 1.4);
        const spot = i ? along([from, stops[i].to], walk) : start;
        const here: Point = back ? along([stops[stops.length - 1].to, start], back) : spot;
        const rest = 1 - back;
        /** 0 before the program reaches a stop, 1 after, and back to 0 as the round ends. */
        const touched = (index: number) => between(now, index + 0.45, index + 0.75) * rest;
        const counts = Array.from(
          { length: 8 },
          (_, row) =>
            stops.reduce((sum, stop, index) => sum + (stop.count === row ? touched(index) : 0), 0) +
            [2, 0, 1, 4, 1, 2, 0, 3][row],
        );
        const wrong = stops[stops.length - 1].to;
        let grid = "";
        for (let y = 0; y < rows; y++)
          for (let x = 0; x < cols; x++)
            if (
              !(x >= own.x && x < own.x + own.w && y >= own.y && y < own.y + own.h) &&
              !(x === table.x && y >= table.y && y < table.y + table.h)
            )
              grid += `M${x * cell + 2.5} ${y * cell + 2.5}h15v15h-15z`;
        return (
          <>
            <path className="cells" d={grid} />
            <g className="orange">
              {Array.from({ length: 64 }, (_, k) => {
                const used =
                  k > 61
                    ? Math.max(
                        ...stops.map((stop, index) => (stop.own === 63 - k ? touched(index) : 0)),
                      )
                    : 0;
                return (
                  <rect
                    key={k}
                    className="fill edged"
                    x={(own.x + (k % 8)) * cell + 2.5}
                    y={(own.y + Math.floor(k / 8)) * cell + 2.5}
                    width={15}
                    height={15}
                    style={{ fillOpacity: n(0.16 + 0.79 * used) }}
                  />
                );
              })}
            </g>
            <g className="blue">
              {counts.map((count, row) => (
                <rect
                  key={row}
                  className="fill edged"
                  x={table.x * cell + 2.5}
                  y={(table.y + row) * cell + 2.5}
                  width={15}
                  height={15}
                  style={{ fillOpacity: n(0.12 + count * 0.18) }}
                />
              ))}
            </g>
            <g className="red">
              <rect
                className="fill edged"
                x={wrong[0] - 7.5}
                y={wrong[1] - 7.5}
                width={15}
                height={15}
                style={{
                  fillOpacity: n(0.95 * refused * rest),
                  strokeOpacity: n(refused * rest),
                }}
              />
            </g>
            <rect
              className="pointer"
              x={n(here[0] - 10)}
              y={n(here[1] - 10)}
              width={20}
              height={20}
              rx={2}
            />
          </>
        );
      }}
    />
  );
}

/** The same opens twice: every one sent out, or counted where they happen. */
export function CopyOrCount({ children }: Caption) {
  const speed = 74;
  const gap = 34;
  return (
    <Moving
      label="Two rows. In the first, every open crosses from the kernel to your program. In the second they stop at a counter in the kernel, and one number crosses now and then"
      size={[640, 236]}
      narrow={[350, 236]}
      from={6.4}
      draw={(t, narrow) => {
        const width = narrow ? 350 : 640;
        const border = narrow ? 212 : 400;
        const counter = narrow ? 128 : 236;
        const newest = Math.floor((t * speed) / gap);
        const marks = (end: number, y: number) =>
          Array.from({ length: Math.ceil(width / gap) + 1 }, (_, k) => newest - k)
            .filter((i) => i >= 0)
            .map((i) => {
              const x = t * speed - i * gap;
              if (x > end) return null;
              return (
                <rect
                  key={i}
                  className="event"
                  x={n(x - 5)}
                  y={y - 5}
                  width={10}
                  height={10}
                  rx={1.5}
                  style={{ opacity: n(between(x, 0, 14) * (1 - between(x, end - 14, end))) }}
                />
              );
            });
        const counted = Math.max(0, Math.floor((t * speed - (counter - 30)) / gap) + 1);
        const every = 3;
        const sent = Math.floor(t / every);
        const since = (t % every) / every;
        const at = (sent * every * speed - (counter - 30)) / gap;
        const value = Math.max(0, Math.floor(at) + 1);
        const go = between(since, 0, 0.5);
        const x = counter + (width - 34 - counter) * go;
        return (
          <>
            <path className="dotted" d={`M${border} 6V230`} />
            <text className="note" x={border - 12} y={18} textAnchor="end">
              kernel
            </text>
            <text className="note" x={border + 12} y={18}>
              your program
            </text>
            <path className="faint" d={`M0 76H${width - 8}`} />
            {marks(width - 8, 76)}
            <path className="faint" d={`M0 172H${width - 34}`} />
            {marks(counter - 24, 172)}
            <g className="blue" style={{ opacity: n(sent ? 1 - between(since, 0.82, 0.98) : 0) }}>
              <rect className="paper" x={n(x - 25)} y={157} width={50} height={30} rx={3} />
              <text className="number" x={n(x)} y={177} textAnchor="middle">
                {value}
              </text>
            </g>
            <Box x={counter - 29} y={155} w={58} tone="blue" on={0.14}>
              <tspan className="number">{counted}</tspan>
            </Box>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** One open on its way through the kernel, with the program run on the way in. */
export function OnTheWay({ children }: Caption) {
  const stops = [
    { text: "python3", w: 82 },
    { text: "openat", w: 82, mono: true },
    { text: "count_opens", w: 118, mono: true, tone: "orange" },
    { text: "open the file", w: 116 },
    { text: "python3", w: 82 },
  ];
  const step = 1.05;
  return (
    <Moving
      label="Python calls openat, the kernel runs count_opens, then opens the file, then Python goes on"
      size={[640, 120]}
      narrow={[350, 316]}
      from={step * 2.6}
      draw={(t, narrow) => {
        const now = (t / step) % (stops.length + 0.8);
        const rounds = (t / step + stops.length + 0.8 - 2.4) / (stops.length + 0.8);
        const run = 27 + Math.floor(rounds);
        // The new count fades in over the old one.
        const fresh = between(rounds % 1, 0, 0.07);
        const total = stops.reduce((sum, stop) => sum + stop.w, 0);
        const space = (640 - total) / (stops.length - 1);
        let left = 0;
        return (
          <>
            {!narrow && (
              <>
                <path className="dotted" d="M100.5 0V120M539.5 0V120" />
                <text className="note" x={114} y={14}>
                  kernel
                </text>
              </>
            )}
            {stops.map((stop, i) => {
              const x = narrow ? 175 - stop.w / 2 : left;
              const y = narrow ? 4 + i * 66 : 44;
              left += stop.w + space;
              const wire = narrow
                ? `M175 ${y + 36}v28`
                : `M${n(x + stop.w + 3)} 61h${n(space - 6)}`;
              const lit = ease(1 - Math.abs(now - i - 0.5) * 1.3);
              const link = between(now, i + 0.8, i + 1.2) * (1 - between(now, i + 1.6, i + 2.2));
              return (
                <g key={i}>
                  {i < stops.length - 1 && (
                    <>
                      <path className="wire" d={wire} />
                      <path className="wire ink" d={wire} style={{ strokeOpacity: n(link) }} />
                    </>
                  )}
                  <Box
                    x={x}
                    y={y}
                    w={stop.w}
                    mono={stop.mono}
                    tone={stop.tone}
                    on={stop.tone ? 0.14 + 0.3 * lit : 0.09 * lit}
                  >
                    {stop.text}
                  </Box>
                  {stop.tone && (
                    <text
                      className="note"
                      x={n(narrow ? x + stop.w + 14 : x + stop.w / 2 + 22)}
                      y={narrow ? y + 22 : 104}
                      textAnchor={narrow ? "start" : "end"}
                    >
                      {!narrow && "count is "}
                      <tspan style={{ fillOpacity: n(Math.abs(2 * fresh - 1)) }}>
                        {fresh < 0.5 ? run - 1 : run}
                      </tspan>
                    </text>
                  )}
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

const byteParts = [
  { bytes: [0], says: "store 32 bits" },
  { bytes: [1], says: "0 is r0, the value. a is r10, the address" },
  { bytes: [2, 3], says: "at an offset of −4" },
  { bytes: [4, 5, 6, 7], says: "a constant, not used by this one" },
];

/** One real instruction, byte by byte. */
export function EightBytes({ children }: Caption) {
  const bytes = ["63", "0a", "fc", "ff", "00", "00", "00", "00"];
  // The line of text the bytes stand for, cut so each piece can light up with its bytes.
  const line = [
    { text: "*(u32 *)(", part: 0 },
    { text: "r10", part: 1 },
    { text: " - 4", part: 2 },
    { text: ") = ", part: 0 },
    { text: "r0", part: 1 },
  ];
  const step = 2.1;
  return (
    <Moving
      label="The eight bytes 63 0a fc ff 00 00 00 00, lit up in groups with the part of the instruction each group stands for"
      size={[640, 124]}
      narrow={[350, 124]}
      from={step * 1.5}
      draw={(t, narrow) => {
        const at = t / step;
        /** How much each part is lit. One fades out while the next fades in. */
        const lit = byteParts.map((_, i) => {
          const from = (((at - i) % byteParts.length) + byteParts.length) % byteParts.length;
          return from < 1 ? between(from, 0, 0.22) : from < 1.22 ? 1 - between(from, 1, 1.22) : 0;
        });
        const w = narrow ? 36 : 48;
        const gap = narrow ? 6 : 10;
        const left = ((narrow ? 350 : 640) - bytes.length * w - (bytes.length - 1) * gap) / 2;
        const whole = (part: number, className?: string) => (
          <text
            className="code large"
            x={narrow ? 175 : 320}
            y={18}
            textAnchor="middle"
            xmlSpace="preserve"
          >
            {line.map((piece, i) => (
              <tspan
                key={i}
                className={className}
                style={{ fillOpacity: part < 0 ? 1 : piece.part === part ? n(lit[part]) : 0 }}
              >
                {piece.text}
              </tspan>
            ))}
          </text>
        );
        return (
          <>
            {whole(-1, "soft")}
            <g className="orange">
              {byteParts.map((_, part) => (
                <g key={part}>{whole(part, "strong")}</g>
              ))}
            </g>
            {bytes.map((byte, i) => {
              const part = byteParts.findIndex((p) => p.bytes.includes(i));
              const x = left + i * (w + gap);
              return (
                <g key={i}>
                  <Box x={x} y={50} w={w} mono>
                    {byte}
                  </Box>
                  <g style={{ opacity: n(lit[part]) }}>
                    <Box x={x} y={50} w={w} mono tone="orange" on={0.2}>
                      {byte}
                    </Box>
                  </g>
                </g>
              );
            })}
            {byteParts.map(({ bytes: group, says }, part) => {
              const middle =
                left + ((group[0] + group[group.length - 1] + 1) * (w + gap)) / 2 - gap / 2;
              return (
                <text
                  key={part}
                  className="note"
                  x={n(clamp(middle, narrow ? 130 : 160, narrow ? 220 : 480))}
                  y={116}
                  textAnchor="middle"
                  style={{ fillOpacity: n(lit[part]) }}
                >
                  {says}
                </text>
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

/** The verifier goes down the program and writes what it knows about r0 beside each line. */
export function Refused({ children }: Caption) {
  const rows = [
    ["call get_current_pid_tgid", "any number"],
    ["r0 >>= 32", "a number below 2³²"],
    ["call map_lookup_elem", "a count, or nothing"],
    ["*r0 += 1", "refused"],
  ];
  const step = 1.3;
  return (
    <Moving
      label="Four instructions. Beside each stands what the kernel knows about r0: any number, a number below two to the 32, a count or nothing, and then refused"
      size={[640, 206]}
      narrow={[350, 288]}
      from={step * 4}
      draw={(t, narrow) => {
        const now = (t / step) % (rows.length + 2.2);
        const line = narrow ? 72 : 48;
        return rows.map(([code, knows], i) => {
          const y = 8 + i * line;
          const seen = between(now, i + 0.2, i + 0.6) * (1 - between(now, 5.8, 6.1));
          const here = ease(1 - Math.abs(now - i - 0.6) * 1.2);
          const last = i === rows.length - 1;
          const w = 226;
          return (
            <g key={code}>
              <Box x={narrow ? 0 : 40} y={y} w={w} mono on={last ? 0 : 0.09 * here}>
                {code}
              </Box>
              {last && (
                <g style={{ opacity: n(seen) }}>
                  <Box x={narrow ? 0 : 40} y={y} w={w} mono tone="red" on={0.14}>
                    {code}
                  </Box>
                </g>
              )}
              <g style={{ opacity: n(seen) }} className={last ? "red" : undefined}>
                {!narrow && <path className="wire" d={`M276 ${y + 17}h52`} />}
                <text className="word" x={narrow ? 2 : 342} y={narrow ? y + 55 : y + 23}>
                  {last ? "" : <tspan className="soft">r0 is </tspan>}
                  {knows}
                </text>
              </g>
            </g>
          );
        });
      }}
    >
      {children}
    </Moving>
  );
}

/** With the check in place the walk splits, and each side knows more than before. */
export function TwoWays({ children }: Caption) {
  const step = 1;
  return (
    <Moving
      label="After the lookup r0 is a count or nothing. The if splits the way in two. On one side r0 is nothing and a new count is stored, on the other r0 is a count and one is added. Both sides meet at the end"
      size={[640, 312]}
      narrow={[350, 312]}
      from={step * 7.6}
      draw={(t, narrow) => {
        const width = narrow ? 350 : 640;
        const mid = width / 2;
        const arm = narrow ? 90 : 150;
        const now = (t / step) % 9.4;
        const way = (side: number): Point[] => [
          [mid, 40],
          [mid, 84],
          [mid + side * arm, 118],
          [mid + side * arm, 232],
          [mid, 268],
        ];
        // How much of the way lies above the if.
        const fork = 44 / (44 + 2 * Math.hypot(arm, 35) + 114);
        const first = between(now, 0.2, 3.4);
        const second = between(now, 4.1, 7.2);
        const fade = 1 - between(now, 8.9, 9.3);
        // Down one side, back up to the if, then down the other.
        const returning = between(now, 3.4, 4.1);
        const spot =
          now < 4.1
            ? along(way(-1), first - (1 - fork) * returning)
            : along(way(1), fork + (1 - fork) * second);
        const path = (side: number) =>
          `M${way(side)
            .map((p) => p.join(" "))
            .join("L")}`;
        const card = (side: number, knows: string, does: string, on: number, tone?: string) => {
          const w = narrow ? 164 : 210;
          const x = mid + side * arm - w / 2;
          return (
            <g className={tone}>
              <rect className="paper" x={x} y={132} width={w} height={76} rx={3} />
              <rect
                className="fill"
                x={x}
                y={132}
                width={w}
                height={76}
                rx={3}
                style={{ fillOpacity: n((tone ? 0.18 : 0.07) * on) }}
              />
              <text className="word" x={x + w / 2} y={162} textAnchor="middle">
                <tspan className="soft">r0 is </tspan>
                {knows}
              </text>
              <text className="note" x={x + w / 2} y={188} textAnchor="middle">
                {does}
              </text>
            </g>
          );
        };
        return (
          <>
            <path className="wire" d={path(-1)} />
            <path className="wire" d={path(1)} />
            {[first, second].map((share, i) => (
              <path
                key={i}
                className="walked"
                d={path(i ? 1 : -1)}
                pathLength={1}
                style={{
                  strokeDasharray: `${n(i ? fork + (1 - fork) * share : share)} 2`,
                  strokeOpacity: n(i && !share ? 0 : fade),
                }}
              />
            ))}
            <rect className="paper" x={mid - 110} y={4} width={220} height={38} rx={3} />
            <text className="word" x={mid} y={29} textAnchor="middle">
              <tspan className="soft">r0 is </tspan>a count, or nothing
            </text>
            <rect className="paper" x={mid - 34} y={68} width={68} height={28} rx={3} />
            <text className="code" x={mid} y={87} textAnchor="middle">
              if
            </text>
            {card(-1, "nothing", "store a 1", between(now, 1.2, 1.8) * fade)}
            {card(1, "a count", "add 1", between(now, 5, 5.6) * fade, "blue")}
            <rect className="paper" x={mid - 34} y={256} width={68} height={30} rx={3} />
            <text className="word" x={mid} y={277} textAnchor="middle">
              exit
            </text>
            <circle
              cx={n(spot[0])}
              cy={n(spot[1])}
              r={5}
              style={{ fillOpacity: n(between(now, 0, 0.25) * (1 - between(now, 7.2, 7.6))) }}
            />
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
    <Moving
      label="A chart. A program that remembers every if needs twice the work for each one more and passes one million at eighteen. A program that forgets needs two hundred at thirty"
      size={[640, 326]}
      narrow={[350, 326]}
      from={7.5}
      draw={(t, narrow) => {
        const width = narrow ? 350 : 640;
        const [left, right, top, base] = [8, width - 14, 44, 270];
        const at = t % 10;
        const ifs = 1 + 29 * ease(clamp(at / 6));
        const end = between(at, 0, 0.35) * (1 - between(at, 9.5, 9.95));
        const x = (i: number) => left + ((right - left) * (i - 1)) / 29;
        const y = (value: number) => base - (base - top) * Math.min(1, value / 1e6);
        const line = (values: number[]) => {
          const last = Math.min(ifs, values.length);
          let d = `M${n(x(1))} ${n(y(values[0]))}`;
          for (let i = 2; i <= last; i++) d += `L${n(x(i))} ${n(y(values[i - 1]))}`;
          const whole = Math.floor(last);
          const next = values[Math.min(whole, values.length - 1)];
          const value = values[whole - 1] + (next - values[whole - 1]) * (last - whole);
          return { d: `${d}L${n(x(last))} ${n(y(value))}`, end: [x(last), y(value)] as Point };
        };
        const red = line(remembers);
        const grey = line(forgets);
        const whole = Math.floor(ifs);
        const count = (value: number) => value.toLocaleString("en-GB");
        const done = between(ifs, 17.6, 18.4);
        return (
          <>
            <path className="dotted" d={`M${left} ${top}H${right}`} />
            <text className="note" x={right} y={top - 12} textAnchor="end">
              the limit, 1,000,000 instructions
            </text>
            <path className="faint" d={`M${left} ${base}H${right}`} />
            {[1, 10, 20, 30].map((i) => (
              <text
                key={i}
                className="note"
                x={n(x(i))}
                y={base + 22}
                textAnchor={i === 1 ? "start" : i === 30 ? "end" : "middle"}
              >
                {i === 1 ? "1 if" : i}
              </text>
            ))}
            <g style={{ opacity: n(end) }}>
              <path className="line" d={grey.d} />
              <circle cx={n(grey.end[0])} cy={n(grey.end[1])} r={4} />
              <text
                className="word"
                x={n(grey.end[0])}
                y={base - 14}
                textAnchor="end"
                style={{ fillOpacity: n(between(ifs, 22, 24)) }}
              >
                forgets: {count(forgets[whole - 1])}
              </text>
              <g className="red">
                <path className="line" d={red.d} />
                <circle cx={n(red.end[0])} cy={n(red.end[1])} r={4} />
                {[`remembers: ${count(remembers[Math.min(whole, 18) - 1])}`, "refused at 18"].map(
                  (text, i) => (
                    <text
                      key={i}
                      className="word"
                      x={n(red.end[0] - 14)}
                      y={n(clamp(red.end[1] + 5, top + 26, base - 14))}
                      textAnchor="end"
                      style={{ fillOpacity: n(i ? done : between(ifs, 8, 10) * (1 - done)) }}
                    >
                      {text}
                    </text>
                  ),
                )}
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

/** Three instructions of the counter and what this machine's processor got for them. */
export function ToMachineCode({ children }: Caption) {
  const pairs = [
    ["r0 >>= 32", "shr rax, 32"],
    ["r6 = 1", "mov ebx, 1"],
    ["lock *(u64 *)r0 += r6", "lock add [rax], rbx"],
  ];
  const step = 1.5;
  return (
    <Moving
      label="Three eBPF instructions, each beside the one x86 instruction it became"
      size={[640, 158]}
      narrow={[350, 260]}
      from={step * 3.4}
      draw={(t, narrow) => {
        const now = (t / step) % 5.6;
        return pairs.map(([from, to], i) => {
          const y = 6 + i * (narrow ? 88 : 54);
          const go = between(now, i + 0.2, i + 0.8);
          const seen = between(now, i + 0.7, i + 1) * (1 - between(now, 5.2, 5.5));
          return (
            <g key={from}>
              <Box x={narrow ? 0 : 44} y={y} w={narrow ? 216 : 232} mono tone="orange" on={0.14}>
                {from}
              </Box>
              <path
                className="wire"
                d={narrow ? `M175 ${y + 36}v8` : `M284 ${y + 17}h72`}
                style={{ opacity: narrow ? 0 : 1 }}
              />
              {!narrow && (
                <circle
                  className="orange"
                  cx={n(284 + 72 * go)}
                  cy={y + 17}
                  r={4}
                  style={{ fillOpacity: n(between(go, 0, 0.3) * (1 - between(go, 0.7, 1))) }}
                />
              )}
              <g style={{ opacity: n(seen) }}>
                <Box x={narrow ? 142 : 364} y={narrow ? y + 38 : y} w={narrow ? 206 : 232} mono>
                  {to}
                </Box>
              </g>
            </g>
          );
        });
      }}
    >
      {children}
    </Moving>
  );
}

const squares = (from: number, to: number, square: (i: number) => string) => {
  let d = "";
  for (let i = from; i < to; i++) d += square(i);
  return d;
};

/** The table fills up. After its last free square, new processes are left out. */
export function FullTable({ children }: Caption) {
  return (
    <Moving
      label="A table of 1,024 squares fills up one by one. The next process finds no free square and is left out"
      size={[640, 214]}
      narrow={[350, 420]}
      from={8.4}
      draw={(t, narrow) => {
        const cols = narrow ? 32 : 64;
        const rows = 1024 / cols;
        const cell = narrow ? 10.9 : 10;
        const at = t % 11;
        // Full rows are one piece. The newest squares fade in, so the front is soft.
        const soft = 24;
        const filled = (1024 + soft) * ease(clamp(at / 7)) ** 1.2;
        const count = Math.min(1024, Math.floor(filled));
        const end = between(at, 0, 0.3) * (1 - between(at, 10.4, 10.9));
        const square = (i: number) => {
          const side = n(cell - 3);
          const x = n((i % cols) * cell + 1.5);
          const y = n(Math.floor(i / cols) * cell + 1.5);
          return `M${x} ${y}h${side}v${side}h-${side}z`;
        };
        const solid = clamp(Math.floor(filled) - soft, 0, 1024);
        const lines = Math.floor(solid / cols);
        const wait = between(at, 7.2, 7.8);
        const y = rows * cell + 34;
        return (
          <>
            <path className="cells" d={squares(0, 1024, square)} />
            <g className="blue" style={{ opacity: n(end) }}>
              {Array.from({ length: lines }, (_, row) => (
                <path
                  key={row}
                  className="fill"
                  d={squares(row * cols, (row + 1) * cols, square)}
                />
              ))}
              <path className="fill" d={squares(lines * cols, solid, square)} />
              {Array.from({ length: count - solid }, (_, k) => (
                <path
                  key={k}
                  className="fill"
                  d={square(solid + k)}
                  style={{ fillOpacity: n(clamp((filled - solid - k) / soft)) }}
                />
              ))}
            </g>
            <text className="note" x={0} y={y}>
              {count.toLocaleString("en-GB")} of 1,024
            </text>
            <g className="red" style={{ opacity: n(wait * end) }}>
              <text className="note" x={cols * cell - 20} y={y} textAnchor="end">
                process 1,025
              </text>
              <rect
                className="fill edged"
                x={n(cols * cell - 11)}
                y={n(y - 10)}
                width={9}
                height={9}
              />
            </g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}
