"use client";

import {
  memo,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { InCard } from "./Card";
import { painter } from "./paint";
import { weights } from "@/lib/motion";

const QUIET = "(prefers-reduced-motion: reduce)";
const NARROW = "(max-width: 640px)";

/** Where each drawing is, by its label: seconds passed, and how fast its time runs. */
const places = new Map<string, { seconds: number; speed: number }>();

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
 *
 * With `once`, a number of seconds, it plays a single time when it comes into view and stays at its
 * last frame. That frame is also what the server sends, and what readers who asked for less motion
 * see until they press Play.
 *
 * It remembers how far it got, so the small picture in a list and the big one in its post are always
 * at the same moment, and one can turn into the other.
 */
export function Moving({
  label,
  size,
  narrow,
  once,
  from = once ?? 0,
  draw,
  children,
}: {
  label: string;
  size: [width: number, height: number];
  narrow?: [width: number, height: number];
  once?: number;
  from?: number;
  draw: (seconds: number, narrow: boolean) => React.ReactNode;
  children?: React.ReactNode;
}) {
  const figure = useRef<HTMLElement>(null);
  const [choice, setChoice] = useState<boolean>();
  const quiet = useMedia(QUIET);
  const small = useMedia(NARROW);
  const awake = useContext(InCard);
  const card = awake !== undefined;

  const [over, setOver] = useState(false);
  const playing = card ? awake && !quiet : (choice ?? !quiet) && !over;
  const latest = useRef(draw);

  useLayoutEffect(() => {
    latest.current = draw;
  });

  // The speed eases, so a drawing glides to a stop and back into motion from wherever it is.
  // Before the first paint, so a page change starts from the right moment of the drawing.
  useLayoutEffect(() => {
    const target = figure.current;
    const svg = target?.querySelector("svg");
    if (!target || !svg) return;
    const paint = painter(svg);
    const isNarrow = svg.classList.contains("narrow");
    const place = places.get(label) ?? { seconds: once && playing ? 0 : from, speed: 0 };
    places.set(label, place);
    if (once && quiet && choice === undefined) place.seconds = from;
    const show = () => paint(latest.current(place.seconds, isNarrow));
    if (place.seconds !== from) show();

    // Played again: the old picture fades, and it starts from the beginning.
    let fresh = 0;
    if (once && playing && place.seconds >= once) {
      svg.style.opacity = "0";
      fresh = window.setTimeout(() => {
        place.seconds = 0;
        fresh = 0;
        show();
        svg.style.opacity = "";
        start();
      }, weights.light * 1000);
    }

    let frame = 0;
    let last = 0;
    let seen = false;
    const tick = (now: number) => {
      const passed = last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      const done = !!once && place.seconds >= once;
      if (done && playing && !fresh) setOver(true);
      const goal = playing && seen && !done ? 1 : 0;
      place.speed += (goal - place.speed) * (1 - Math.exp(-passed / 0.14));
      if (goal === 0 && place.speed < 0.004) place.speed = 0;
      if (passed && place.speed) {
        place.seconds += passed * place.speed;
        show();
      }
      frame = goal || place.speed ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting;
        start();
      },
      { threshold: once ? 0.7 : 0 },
    );
    watch.observe(target);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(fresh);
      svg.style.opacity = "";
    };
  }, [playing, small, from, once, quiet, choice, label]);

  const go = over ? "Play again" : "Play";
  const button = (
    <button
      type="button"
      aria-label={playing ? "Pause" : go}
      data-playing={playing || undefined}
      onClick={() => {
        setOver(false);
        setChoice(!playing);
      }}
    >
      <span>Pause</span>
      <span>{go}</span>
    </button>
  );
  const still = { label, from, draw };
  const whole = (all: [number, number]) => `0 0 ${all[0]} ${all[1]}`;
  if (card)
    return (
      <span ref={figure} className="plain-moving">
        <Still {...still} view={whole(size)} />
      </span>
    );

  return (
    <figure ref={figure} className="plain-moving">
      {!narrow && <Still {...still} view={whole(size)} />}
      {narrow && small !== true && <Still {...still} view={whole(size)} className="wide" />}
      {narrow && small !== false && <Still {...still} view={whole(narrow)} className="narrow" />}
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
    view,
    className,
    from,
    draw,
  }: {
    label: string;
    view: string;
    className?: string;
    from: number;
    draw: (seconds: number, narrow: boolean) => React.ReactNode;
  }) {
    return (
      <svg className={className} viewBox={view} role="img" aria-label={label}>
        {draw(from, className === "narrow")}
      </svg>
    );
  },
  () => true,
);
