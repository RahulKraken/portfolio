"use client";

import { useEffect, useRef } from "react";

/**
 * Rahul's ripple portrait, the one that plays when the link is shared. Same clip and same timing as
 * public/og/ripple-portrait-v1.mp4, made for a white page: ink instead of brown, and lines that thin
 * out and fade away from the face. The first frame is a picture, so it stands still for readers who
 * asked for less motion and wherever a phone won't play it.
 */
export function Portrait({ alt }: { alt: string }) {
  const clip = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = clip.current;
    if (!video) return;
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)");
    let seen = false;
    const go = () => {
      if (seen && !quiet.matches) video.play().catch(() => {});
      else video.pause();
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      go();
    });
    watch.observe(video);
    quiet.addEventListener("change", go);
    return () => {
      watch.disconnect();
      quiet.removeEventListener("change", go);
    };
  }, []);

  return (
    <video
      ref={clip}
      className="plain-portrait"
      role="img"
      aria-label={alt}
      src="/ripple-portrait.mp4"
      poster="/ripple-portrait.webp"
      width={960}
      height={1012}
      preload="none"
      muted
      loop
      playsInline
      disablePictureInPicture
    />
  );
}
