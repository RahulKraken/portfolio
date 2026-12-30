"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const QUIET = "(prefers-reduced-motion: reduce)";

function onQuietChange(change: () => void) {
  const query = window.matchMedia(QUIET);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

/**
 * A drawing that moves while it is on screen. `draw` gets the seconds passed and returns what goes
 * inside the svg. Starting at `from`, so the first frame, and the only one for readers who asked
 * for less motion, already says what the drawing is about.
 */
export function Moving({
  label,
  size,
  from = 0,
  draw,
  children,
}: {
  label: string;
  size: [width: number, height: number];
  from?: number;
  draw: (seconds: number) => React.ReactNode;
  children: React.ReactNode;
}) {
  const figure = useRef<HTMLElement>(null);
  const [seconds, setSeconds] = useState(from);
  const [choice, setChoice] = useState<boolean>();
  const quiet = useSyncExternalStore(
    onQuietChange,
    () => window.matchMedia(QUIET).matches,
    () => false,
  );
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

  return (
    <figure ref={figure} className="plain-moving">
      <svg viewBox={`0 0 ${size[0]} ${size[1]}`} role="img" aria-label={label}>
        {draw(seconds)}
      </svg>
      <figcaption>
        {children}{" "}
        <button type="button" onClick={() => setChoice(!playing)}>
          {playing ? "Pause" : "Play"}
        </button>
      </figcaption>
    </figure>
  );
}
