"use client";

import { useEffect, useRef, useState } from "react";
import { startInk } from "./ink";

/** Two moves further apart than this are not one stroke. */
const GAP = 120;

/**
 * Rahul's ripple portrait, the one that plays when the link is shared. Same clip and same timing as
 * public/og/ripple-portrait-v1.mp4, made for a white page: ink instead of brown, and lines that thin
 * out and fade away from the face.
 *
 * A pointer that moves over it drags the lines along like ink on water, see ink.ts. Left alone it is
 * the clip and nothing else. Without WebGL the clip itself plays, and readers who asked for less
 * motion get its first frame.
 */
export function Portrait({ alt }: { alt: string }) {
  const clip = useRef<HTMLVideoElement>(null);
  const water = useRef<HTMLCanvasElement>(null);
  const [showing, setShowing] = useState<"clip" | "ink">();

  useEffect(() => {
    const video = clip.current;
    const canvas = water.current;
    if (!video || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const place = canvas.getBoundingClientRect();
    const size = () => {
      const dots = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.round(canvas.getBoundingClientRect().width * dots);
      if (width === canvas.width) return;
      canvas.width = width;
      canvas.height = Math.round((width * 1012) / 960);
    };
    if (place.width) size();
    const ink = startInk(canvas, video, () => setShowing("ink"));
    video.src = ink ? "/ripple-ink.mp4" : "/ripple-portrait.mp4";
    const plays = () => setShowing("clip");
    if (!ink) video.addEventListener("playing", plays, { once: true });

    let seen = false;
    const go = () => {
      const on = seen && !document.hidden;
      if (on) video.play().catch(() => {});
      else video.pause();
      ink?.run(on);
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      go();
    });
    watch.observe(canvas);
    const fit = new ResizeObserver(() => {
      size();
      ink?.resize();
    });
    fit.observe(canvas);

    let last: { x: number; y: number; time: number } | undefined;
    const lift = () => {
      last = undefined;
    };
    const drag = (event: PointerEvent) => {
      if (!seen) return;
      const box = canvas.getBoundingClientRect();
      const moves = event.getCoalescedEvents?.() ?? [];
      for (const move of moves.length ? moves : [event]) {
        const x = (move.clientX - box.left) / box.width;
        const y = (move.clientY - box.top) / box.height;
        const over = x > -0.1 && x < 1.1 && y > -0.1 && y < 1.1;
        const time = move.timeStamp;
        if (over && last && time > last.time && time - last.time < GAP)
          ink?.stroke([last.x, last.y], [x, y], (time - last.time) / 1000);
        last = over ? { x, y, time } : undefined;
      }
    };
    if (ink) {
      window.addEventListener("pointermove", drag, { passive: true });
      window.addEventListener("pointerdown", lift, { passive: true });
      window.addEventListener("pointercancel", lift, { passive: true });
    }
    document.addEventListener("visibilitychange", go);
    return () => {
      watch.disconnect();
      fit.disconnect();
      window.removeEventListener("pointermove", drag);
      window.removeEventListener("pointerdown", lift);
      window.removeEventListener("pointercancel", lift);
      document.removeEventListener("visibilitychange", go);
      video.removeEventListener("playing", plays);
      ink?.stop();
    };
  }, []);

  return (
    <div className="plain-portrait" data-showing={showing}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already the right size */}
      <img src="/ripple-portrait.webp" alt={alt} width={960} height={1012} />
      <video ref={clip} aria-hidden preload="auto" muted loop playsInline disablePictureInPicture />
      <canvas ref={water} aria-hidden />
    </div>
  );
}
