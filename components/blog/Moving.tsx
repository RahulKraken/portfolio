"use client";

import { memo, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { painter } from "./paint";

const QUIET = "(prefers-reduced-motion: reduce)";
const NARROW = "(max-width: 640px)";

/** Whether the reader's screen matches. Undefined on the server, which can't know. */
function useMedia(query: string) {
  const subscribe = useCallback(
    (change: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", change);
      return () => list.removeEventListener("change", change);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => undefined,
  );
}

/**
 * A drawing that moves while it is on screen. `draw` gets the seconds passed and returns what goes
 * inside the svg. Starting at `from`, so the first frame, and the only one for readers who asked
 * for less motion, already says what the drawing is about.
 *
 * With a `narrow` size, `draw` is also asked for a layout for phones. The server sends both and the
 * stylesheet shows one, so nothing jumps while the page wakes up.
 */
export function Moving({
  label,
  size,
  narrow,
  from = 0,
  draw,
  children,
}: {
  label: string;
  size: [width: number, height: number];
  narrow?: [width: number, height: number];
  from?: number;
  draw: (seconds: number, narrow: boolean) => React.ReactNode;
  children?: React.ReactNode;
}) {
  const figure = useRef<HTMLElement>(null);
  const [choice, setChoice] = useState<boolean>();
  const quiet = useMedia(QUIET);
  const small = useMedia(NARROW);
  const playing = choice ?? !quiet;

  /** How far the drawing has got, and how fast its time runs, from 0 to 1. */
  const seconds = useRef(from);
  const speed = useRef(0);
  const latest = useRef(draw);

  useEffect(() => {
    latest.current = draw;
  });

  // The speed eases, so a drawing glides to a stop and back into motion from wherever it is.
  useEffect(() => {
    const target = figure.current;
    const svg = target?.querySelector("svg");
    if (!target || !svg) return;
    const paint = painter(svg);
    const isNarrow = svg.classList.contains("narrow");
    const show = () => paint(latest.current(seconds.current, isNarrow));
    if (seconds.current !== from) show();

    let frame = 0;
    let last = 0;
    let seen = false;
    const tick = (now: number) => {
      const passed = last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      const goal = playing && seen ? 1 : 0;
      speed.current += (goal - speed.current) * (1 - Math.exp(-passed / 0.14));
      if (goal === 0 && speed.current < 0.004) speed.current = 0;
      if (passed && speed.current) {
        seconds.current += passed * speed.current;
        show();
      }
      frame = goal || speed.current ? requestAnimationFrame(tick) : 0;
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    });
    watch.observe(target);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [playing, small, from]);

  const button = (
    <button
      type="button"
      aria-label={playing ? "Pause" : "Play"}
      data-playing={playing || undefined}
      onClick={() => setChoice(!playing)}
    >
      <span>Pause</span>
      <span>Play</span>
    </button>
  );
  const still = { label, from, draw };

  return (
    <figure ref={figure} className="plain-moving">
      {!narrow && <Still {...still} size={size} />}
      {narrow && small !== true && <Still {...still} size={size} className="wide" />}
      {narrow && small !== false && <Still {...still} size={narrow} className="narrow" />}
      {children ? (
        <figcaption>
          {children} {button}
        </figcaption>
      ) : (
        button
      )}
    </figure>
  );
}

/** The first frame, which the server sends. After that the painter owns what is inside. */
const Still = memo(
  function Still({
    label,
    size,
    className,
    from,
    draw,
  }: {
    label: string;
    size: [width: number, height: number];
    className?: string;
    from: number;
    draw: (seconds: number, narrow: boolean) => React.ReactNode;
  }) {
    return (
      <svg
        className={className}
        viewBox={`0 0 ${size[0]} ${size[1]}`}
        role="img"
        aria-label={label}
      >
        {draw(from, className === "narrow")}
      </svg>
    );
  },
  () => true,
);
