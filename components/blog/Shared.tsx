"use client";

import { ViewTransition } from "react";
import { travel, weights } from "@/lib/motion";

type Box = { x: number; y: number; width: number; height: number };

/** How far off the straight way a thing may go, as a share of the way and in pixels. */
const BOW = 0.16;
const MOST = 72;

/**
 * The way between a small place and a big one, both given by their middles. A thing leaves the small
 * place sideways, towards the middle of the page, and only then rises to the big one. The way back is
 * the same way.
 */
function arc(small: [number, number], big: [number, number]) {
  const [dx, dy] = [big[0] - small[0], big[1] - small[1]];
  const long = Math.hypot(dx, dy) || 1;
  // Square to the straight way, on the side of the corner it would turn at if it went sideways first.
  const side = dx * dy > 0 ? 1 : -1;
  const [nx, ny] = [(side * dy) / long, (-side * dx) / long];
  // Slanted ways bend the most. Level and upright ones have hardly a corner to turn at, and what only
  // grows where it stands goes straight.
  const corner = Math.min(Math.abs(dx), Math.abs(dy)) / long;
  const slant = Math.min(1, Math.max(corner * 3, Math.min(0.45, corner * 8)));
  const bow = Math.min(MOST, BOW * long) * slant * 2;
  const middle = [small[0] + dx / 2 + nx * bow, small[1] + dy / 2 + ny * bow];
  return (share: number) =>
    [0, 1].map(
      (k) =>
        (1 - share) ** 2 * small[k] + 2 * (1 - share) * share * middle[k] + share ** 2 * big[k],
    );
}

/**
 * The browser moves a shared thing on a ruler line and grows it in step. This gives it a curved way,
 * and its size a clock of its own: it sets off before it grows, and shrinks before it lands.
 */
function bendTheWay(name: string, seconds: number, live?: string) {
  const group = `::view-transition-group(${name})`;
  const running = document
    .getAnimations()
    .filter(({ effect }) => effect instanceof KeyframeEffect && effect.pseudoElement === group);
  const animation = running.find((one) => one instanceof CSSAnimation);
  if (!animation) return;
  // What is left of the last time.
  for (const one of running) if (one !== animation) one.cancel();
  const effect = animation.effect as KeyframeEffect;
  const box = (): Box => {
    const { transform, width, height } = getComputedStyle(document.documentElement, group);
    const { e, f } = new DOMMatrix(transform);
    return { x: e, y: f, width: parseFloat(width), height: parseFloat(height) };
  };
  const { currentTime } = animation;
  animation.currentTime = 0;
  const from = box();
  animation.currentTime = Number(effect.getComputedTiming().endTime) - 0.01;
  const to = box();
  animation.currentTime = currentTime;
  if (!(from.width && to.width)) return;

  const middle = ({ x, y, width, height }: Box): [number, number] => [
    x + width / 2,
    y + height / 2,
  ];
  const grows = to.width >= from.width;
  const way = grows ? arc(middle(from), middle(to)) : arc(middle(to), middle(from));
  const sizeAt = (time: number) => {
    const size = travel(grows ? (time - 0.08) / 0.92 : time / 0.92);
    return [
      from.width + (to.width - from.width) * size,
      from.height + (to.height - from.height) * size,
      grows ? size : 1 - size,
    ];
  };
  const frames = Array.from({ length: 41 }, (_, i) => {
    const time = i / 40;
    const gone = travel(time);
    const [width, height] = sizeAt(time);
    const [x, y] = way(grows ? gone : 1 - gone);
    return {
      transform: `translate(${x - width / 2}px, ${y - height / 2}px)`,
      width: `${width}px`,
      height: `${height}px`,
    };
  });
  // The browser's own way comes back for a moment whenever something about the thing changes, so it goes.
  const duration = seconds * 1000;
  const bent = document.documentElement.animate(frames, {
    pseudoElement: group,
    duration,
    fill: "both",
  });
  bent.currentTime = currentTime;
  animation.cancel();
  // It holds its last frame until the browser has put the page itself back.
  bent.finished.then(
    () => setTimeout(() => bent.cancel(), 300),
    () => {},
  );
  if (live) keepSharp(live, bent, duration, grows ? to : from, sizeAt);
}

/**
 * On the way the browser shows a thing drawn at the size it has at the end, or a photo of what it was
 * at the start, stretched. So a small picture on its way to big was a blur that snapped into focus.
 * Instead the real picture on the new page is drawn anew at every frame, at the size it has on the
 * screen. `--big`, from 0 to 1, tells the stylesheet how far it is, for what differs between small and
 * big: the weight of the lines and the words.
 *
 * Only the picture inside the frame changes. The frame, which the browser follows, is as big as the
 * picture ever gets, so that the browser has nothing to work out anew.
 */
function keepSharp(
  live: string,
  animation: Animation,
  duration: number,
  biggest: Box,
  sizeAt: (time: number) => number[],
) {
  const stage = document.querySelector<HTMLElement>(`[data-picture="${live}"]`);
  const frame = stage?.firstElementChild as HTMLElement | null | undefined;
  const picture = frame?.firstElementChild as HTMLElement | null | undefined;
  if (!stage || !frame || !picture) return;
  const root = document.documentElement;
  const zoom = (stage as { currentCSSZoom?: number }).currentCSSZoom ?? 1;
  const resize = ({ style }: HTMLElement, width: number, height: number) => {
    style.width = `${width / zoom}px`;
    style.height = `${height / zoom}px`;
  };
  // Its place on the page stays as it is.
  const place = stage.getBoundingClientRect();
  resize(stage, place.width, place.height);
  resize(frame, biggest.width, biggest.height);
  root.style.setProperty("--picture-wide", `${biggest.width}px`);
  root.style.setProperty("--picture-high", `${biggest.height}px`);
  stage.dataset.onTheWay = "";

  let next = 0;
  const draw = () => {
    const [width, height, big] = sizeAt(Number(animation.currentTime ?? duration) / duration);
    resize(picture, width, height);
    stage.style.setProperty("--big", String(big));
    next = requestAnimationFrame(draw);
  };
  draw();
  const settle = () => {
    cancelAnimationFrame(next);
    delete stage.dataset.onTheWay;
    for (const { style } of [stage, frame, picture]) {
      for (const name of ["width", "height", "--big"]) style.removeProperty(name);
    }
  };
  animation.finished.then(settle, settle);
}

/** Something that stands on two pages. Going from one to the other, it travels to its new place. */
export function Shared({
  name,
  share,
  weight = "heavy",
  live,
  children,
}: {
  name: string;
  share: string;
  /** Lighter things get there sooner. */
  weight?: keyof typeof weights;
  /** The `data-picture` of the box around it, if it should be drawn anew at every size. */
  live?: string;
  children: React.ReactNode;
}) {
  const seconds = weight === "heavy" ? weights.heavy : (weights.heavy + weights[weight]) / 2;
  return (
    <ViewTransition
      name={name}
      share={share}
      default="none"
      onShare={() => {
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
          bendTheWay(name, seconds, live);
      }}
    >
      {children}
    </ViewTransition>
  );
}
