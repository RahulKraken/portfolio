"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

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
  const [seconds, setSeconds] = useState(from);
  const [choice, setChoice] = useState<boolean>();
  const quiet = useMedia(QUIET);
  const small = useMedia(NARROW);
  const playing = choice ?? !quiet;

  useEffect(() => {
    if (!playing || !figure.current) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const passed = last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      setSeconds((before) => before + passed);
      frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    watch.observe(figure.current);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [playing]);

  const svg = (box: [number, number], isNarrow: boolean, className?: string) => (
    <svg className={className} viewBox={`0 0 ${box[0]} ${box[1]}`} role="img" aria-label={label}>
      {draw(seconds, isNarrow)}
    </svg>
  );
  const button = (
    <button type="button" onClick={() => setChoice(!playing)}>
      {playing ? "Pause" : "Play"}
    </button>
  );

  return (
    <figure ref={figure} className="plain-moving">
      {!narrow && svg(size, false)}
      {narrow && small !== true && svg(size, false, "wide")}
      {narrow && small !== false && svg(narrow, true, "narrow")}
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
