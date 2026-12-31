"use client";

import { along, between, chance, ease, n, near, WIDTH, type Caption } from "./draw";
import { Moving } from "./Moving";

/** A call goes down into the kernel, stops at a hook while a small program runs, and goes on. */
export function HookFigure({ children }: Caption) {
  const hook = 350;
  const floor = 126;
  const before: [number, number][] = [
    [150, 34],
    [150, floor],
    [hook, floor],
  ];
  const after: [number, number][] = [
    [hook, floor],
    [560, floor],
    [560, 34],
  ];
  return (
    <Moving
      label="A dot goes from a program down into the kernel, stops at a hook while a small program runs, then goes back up"
      size={[WIDTH, 226]}
      from={1.9}
      draw={(t) => {
        const run = t / 4;
        const at = run % 1;
        const [x, y] = at < 0.38 ? along(before, at / 0.38) : along(after, (at - 0.62) / 0.38);
        const on = between(at, 0.36, 0.4) * (1 - between(at, 0.64, 0.74));
        return (
          <>
            <path className="dotted" d={`M0 74H${WIDTH}`} />
            <text x={0} y={39}>
              program
            </text>
            <g id="part-kernel">
              <text x={0} y={131}>
                kernel
              </text>
              <path className="line" d={`M150 34V${floor}H560V34`} />
            </g>
            <g id="part-hook">
              <circle cx={hook} cy={floor} r={n(8 + 5 * on)} className="ring" />
              <text x={hook} y={floor - 24} textAnchor="middle">
                hook
              </text>
            </g>
            <g id="part-small" className="second">
              <path
                className="dotted"
                d={`M${hook} ${floor + 14}V168`}
                style={{ stroke: "currentColor" }}
              />
              {[44, 62, 30].map((width, i) => (
                <path
                  key={i}
                  className="line"
                  d={`M${hook - 32} ${178 + i * 11}h${width}`}
                  style={{
                    strokeOpacity: n(
                      0.25 +
                        0.75 *
                          between(at, 0.38 + i * 0.07, 0.42 + i * 0.07) *
                          (1 - between(at, 0.66, 0.8)),
                    ),
                  }}
                />
              ))}
              <text x={hook + 50} y={194}>
                run {Math.floor(run + 0.62) + 1}
              </text>
            </g>
            <circle className="second" cx={n(x)} cy={n(y)} r={6} />
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** The same packets twice: copied up one by one, or picked out before they cross. */
export function FilterFigure({ children }: Caption) {
  const border = 420;
  const gate = 230;
  const speed = 90;
  const gap = 42;
  const wanted = (i: number) => ((i % 5) + 5) % 5 === 2;
  const start = 70;
  /** How many packets, all or only the wanted ones, have reached x by now. */
  const passed = (t: number, x: number, only: boolean) => {
    const last = Math.floor((t * speed - (x - start)) / gap);
    if (last < 0) return 0;
    return only ? Math.floor((last + 3) / 5) : last + 1;
  };
  return (
    <Moving
      label="Two rows of packets. In the first all of them cross into the program, in the second only one in five does"
      size={[WIDTH, 232]}
      from={7}
      draw={(t) => {
        const newest = Math.floor((t * speed) / gap);
        const packets = Array.from({ length: 16 }, (_, k) => newest - k).filter((i) => i >= 0);
        return (
          <>
            <path className="dotted" d={`M${border} 0V232`} />
            <text x={border - 14} y={18} textAnchor="end">
              kernel
            </text>
            <text x={border + 14} y={18}>
              program
            </text>
            {[false, true].map((filtered, row) => {
              const y = 78 + row * 100;
              return (
                <g key={row} id={filtered ? "part-filtered" : "part-copied"}>
                  <path className="faint" d={`M${start} ${y}H${WIDTH - 60}`} />
                  {filtered && <path className="line second" d={`M${gate} ${y - 22}v44`} />}
                  {packets.map((i) => {
                    const x = start + t * speed - i * gap;
                    if (x > WIDTH - 60) return null;
                    const stop = filtered ? gate : WIDTH - 130;
                    const gone = wanted(i) ? 0 : between(x, stop, stop + 26);
                    return (
                      <circle
                        key={i}
                        className={wanted(i) ? "second" : undefined}
                        cx={n(x)}
                        cy={n(y + gone * 14)}
                        r={5}
                        style={{
                          fillOpacity: n(
                            (1 - gone) *
                              between(x, start, start + 16) *
                              (1 - between(x, WIDTH - 90, WIDTH - 62)),
                          ),
                        }}
                      />
                    );
                  })}
                  <text x={border + 14} y={y + 38}>
                    {passed(t, border, filtered)} copied
                  </text>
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

/** Every branch of a program is followed before it may run. One bad branch is enough to stop it. */
export function VerifierFigure({ children }: Caption) {
  const depth = 3;
  const node = (level: number, i: number): [number, number] => [
    30 + level * 145,
    (200 / 2 ** level) * (i + 0.5) + 4,
  ];
  const bad = 5;
  const step = 0.62;
  return (
    <Moving
      label="A dot follows every branch of a tree. When one branch ends in a cross, the program is refused"
      size={[WIDTH, 212]}
      from={step * 5.4}
      draw={(t) => {
        const cycle = step * 11;
        const good = Math.floor(t / cycle) % 2 === 1;
        const now = (t % cycle) / step;
        const limit = good ? 8 : bad + 1;
        const done = Math.min(limit, Math.floor(now));
        const walk = now < limit ? now % 1 : 1;
        const leaf = Math.min(limit - 1, Math.floor(now));
        const path = (i: number) =>
          Array.from({ length: depth + 1 }, (_, level) => node(level, i >> (depth - level)));
        const [x, y] = along(path(leaf), ease(walk));
        const ended = now >= limit;
        const refused = !good && ended;
        return (
          <>
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                className="faint"
                d={`M${path(i)
                  .map((p) => p.map(n).join(" "))
                  .join("L")}`}
              />
            ))}
            <g id="part-branches">
              {Array.from({ length: done }, (_, i) => (
                <path
                  key={i}
                  className="line"
                  d={`M${path(i)
                    .map((p) => p.map(n).join(" "))
                    .join("L")}`}
                />
              ))}
              {Array.from({ length: depth }, (_, level) =>
                Array.from({ length: 2 ** level }, (_, i) => {
                  const [cx, cy] = node(level, i);
                  return <circle key={`${level}-${i}`} cx={n(cx)} cy={n(cy)} r={3.5} />;
                }),
              )}
            </g>
            <g id="part-bad" className="second">
              {!good && (
                <path
                  className="line"
                  d={`M${node(3, bad)[0] + 12} ${n(node(3, bad)[1] - 6)}l12 12m0-12l-12 12`}
                  style={{ strokeOpacity: refused ? 1 : 0.3 }}
                />
              )}
              <text x={node(3, 0)[0] + 50} y={110} style={{ fillOpacity: ended ? 1 : 0 }}>
                {good ? "loads" : "refused"}
              </text>
            </g>
            <circle className="second" cx={n(x)} cy={n(y)} r={6} />
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** Eleven registers. A call uses up five, brings one back, and leaves the rest alone. */
export function RegistersFigure({ children }: Caption) {
  const cell = WIDTH / 11;
  const y = 40;
  const box = 40;
  const call = 168;
  const centre = (i: number) => (i + 0.5) * cell;
  return (
    <Moving
      label="Eleven boxes named r0 to r10. The values in r1 to r5 go into a call and one value comes back in r0"
      size={[WIDTH, 200]}
      from={2.6}
      draw={(t) => {
        const at = t % 7;
        const appear = between(at, 0.2, 0.8);
        const down = between(at, 1.6, 2.7);
        const up = between(at, 3.4, 4.4);
        const fade = 1 - between(at, 6.4, 6.9);
        const block = (x: number, top: number, opacity: number, key: string) => (
          <rect
            key={key}
            x={n(x - 11)}
            y={n(top - 11)}
            width={22}
            height={22}
            rx={3}
            style={{ fillOpacity: n(opacity) }}
          />
        );
        return (
          <>
            {Array.from({ length: 11 }, (_, i) => (
              <g key={i}>
                <rect
                  className="faint"
                  x={n(centre(i) - box / 2)}
                  y={y}
                  width={box}
                  height={box}
                  rx={4}
                />
                <text x={n(centre(i))} y={y - 14} textAnchor="middle">
                  r{i}
                </text>
              </g>
            ))}
            <g id="part-call">
              <path className="line" d={`M${n(centre(1))} ${call + 16}H${n(centre(5))}`} />
              <text x={n(centre(5) + 34)} y={call + 20}>
                call
              </text>
            </g>
            <g id="part-arguments" className="second">
              {[1, 2, 3, 4, 5].map((i) =>
                block(
                  centre(i) + (centre(3) - centre(i)) * down * 0.6,
                  y + box / 2 + (call - y - box / 2) * down,
                  appear * (1 - between(at, 2.5, 2.9)),
                  `a${i}`,
                ),
              )}
            </g>
            <g id="part-answer" className="second">
              {block(
                centre(3) + (centre(0) - centre(3)) * up,
                call + (y + box / 2 - call) * up,
                between(at, 3.1, 3.4) * fade,
                "answer",
              )}
            </g>
            <g id="part-kept">
              {[6, 7, 8, 9].map((i) => block(centre(i), y + box / 2, 1, `k${i}`))}
            </g>
            <g id="part-frame">{block(centre(10), y + box / 2, 0.3, "frame")}</g>
          </>
        );
      }}
    >
      {children}
    </Moving>
  );
}

/** Packets meet a small program at the driver. Unwanted ones go no further. */
export function XdpFigure({ children }: Caption) {
  const driver = 190;
  const record = 330;
  const speed = 95;
  const gap = 58;
  const y = 84;
  const unwanted = (i: number) => chance(i + 3) < 0.55;
  return (
    <Moving
      label="Packets reach the network driver. Some are dropped there, the others get a box around them and go on"
      size={[WIDTH, 176]}
      from={7}
      draw={(t) => {
        const newest = Math.floor((t * speed) / gap);
        return (
          <>
            <path className="line" d={`M0 ${y}H${WIDTH}`} style={{ strokeOpacity: 0.16 }} />
            <g id="part-driver" className="second">
              <path className="line" d={`M${driver} ${y - 32}v64`} />
            </g>
            <text x={driver} y={y - 48} textAnchor="middle">
              driver
            </text>
            <path className="dotted" d={`M${record} ${y - 32}v64`} />
            <text x={record + 14} y={y - 48}>
              network stack
            </text>
            {Array.from({ length: 13 }, (_, k) => newest - k)
              .filter((i) => i >= 0)
              .map((i) => {
                const x = t * speed - i * gap;
                const drop = unwanted(i) ? between(x, driver, driver + 70) : 0;
                const px = drop ? driver + (x - driver) * 0.3 : x;
                const boxed = unwanted(i) ? 0 : between(x, record - 6, record + 24);
                return (
                  <g key={i} data-part={unwanted(i) ? "part-dropped" : "part-record"}>
                    <circle
                      className={unwanted(i) ? "second" : undefined}
                      cx={n(px)}
                      cy={n(y + drop * 74)}
                      r={5}
                      style={{
                        fillOpacity: n(
                          (1 - between(drop, 0.5, 1)) * (1 - between(x, WIDTH - 60, WIDTH - 16)),
                        ),
                      }}
                    />
                    {boxed > 0 && (
                      <rect
                        className="line"
                        x={n(x - 15)}
                        y={y - 15}
                        width={30}
                        height={30}
                        rx={4}
                        style={{
                          strokeOpacity: n(boxed * (1 - between(x, WIDTH - 60, WIDTH - 16))),
                        }}
                      />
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

/** Events add to a table in the kernel. A program reads the totals now and then. */
export function MapFigure({ children }: Caption) {
  const keys = 5;
  const left = 180;
  const gap = 84;
  const base = 196;
  const rate = 9;
  const cycle = 16;
  const reading = 4;
  const key = (i: number) => Math.floor(chance(i * 7 + 1) ** 1.6 * keys);
  return (
    <Moving
      label="Dots fall onto five growing bars. Every few seconds the five totals are read in one go"
      size={[WIDTH, 224]}
      from={7.7}
      draw={(t) => {
        const at = t % cycle;
        const count = Math.floor(at * rate);
        const totals = Array.from({ length: keys }, () => 0);
        for (let i = 0; i < count; i++) totals[key(i)]++;
        const falling = Array.from({ length: 5 }, (_, k) => count + k);
        const since = at % reading;
        const read = at >= reading ? 1 - between(since, 0.1, 1.3) : 0;
        const height = (total: number) => Math.min(108, total * 1.9);
        return (
          <>
            <path className="dotted" d="M0 48H640" />
            <text x={0} y={30}>
              program
            </text>
            <text x={0} y={base}>
              kernel
            </text>
            <g id="part-map">
              <path className="line" d={`M${left - 34} ${base}H${left + gap * (keys - 1) + 34}`} />
              {totals.map((total, i) => (
                <rect
                  key={i}
                  x={left + i * gap - 17}
                  y={n(base - height(total))}
                  width={34}
                  height={n(height(total))}
                  rx={2}
                />
              ))}
            </g>
            <g id="part-events">
              {falling.map((i) => {
                const wait = i / rate - at;
                const top = base - height(totals[key(i)]) - 6;
                return (
                  <circle
                    key={i}
                    cx={left + key(i) * gap}
                    cy={n(top - wait * 90)}
                    r={3.5}
                    style={{ fillOpacity: n(1 - between(wait, 0.3, 0.55)) }}
                  />
                );
              })}
            </g>
            <g id="part-read" className="second">
              {totals.map((_, i) => {
                const then = Math.floor(at / reading) * reading;
                let seen = 0;
                for (let e = 0; e < Math.floor(then * rate); e++) if (key(e) === i) seen++;
                const from = base - height(seen) - 14;
                const y = from + (32 - from) * (1 - read);
                return (
                  <text
                    key={i}
                    x={left + i * gap}
                    y={n(y)}
                    textAnchor="middle"
                    style={{ fillOpacity: at >= reading ? 1 : 0 }}
                  >
                    {seen}
                  </text>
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

const lines = [
  ["r6 = r1", "mov rbx, rdi"],
  ["r6 += 1", "add rbx, 1"],
  ["r0 = r6", "mov rax, rbx"],
];

/** Bytecode on the left turns, line by line, into the machine's own instructions. */
export function JitFigure({ children }: Caption) {
  return (
    <Moving
      label="Three lines of eBPF bytecode, each turned into one x86 instruction"
      size={[WIDTH, 168]}
      from={3.6}
      draw={(t) => {
        const at = t % 7;
        return lines.map(([from, to], i) => {
          const y = 40 + i * 50;
          const go = between(at, 0.4 + i * 1.3, 1.5 + i * 1.3);
          const lit = near(go - 1, 1) * (1 - between(at, 6.4, 6.9));
          return (
            <g key={from}>
              <text className="code" x={40} y={y} data-part="part-bytecode">
                {from}
              </text>
              <path className="faint" d={`M210 ${y - 5}H350`} />
              <circle
                className="second"
                cx={n(210 + 140 * go)}
                cy={y - 5}
                r={5}
                style={{ fillOpacity: go > 0 && go < 1 ? 1 : 0 }}
              />
              <text
                className="code second"
                x={376}
                y={y}
                data-part="part-machine"
                style={{ fillOpacity: n(lit) }}
              >
                {to}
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
