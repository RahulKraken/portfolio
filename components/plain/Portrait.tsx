"use client";

import { useEffect, useRef } from "react";

/* His face in one set of rings that spread from the ear. Every ring gets thicker where the face is
   darker. public/portrait.png holds the face: red is how dark a spot is, green where he ends. */

const [WIDE, HIGH] = [368, 482];
const EAR = { x: 238, y: 203 };
const SPACE = 4;
const THIN = 0.5;
const INK = "#1a1a1a";
/** Seconds the rings take to spread, once per visit. */
const SPREAD = 1.7;

let drawn = false;

type Ring = {
  /** x, y, the way outwards (nx, ny) and how thick, for every point. */
  points: Float32Array;
  /** Where every point is in this frame. */
  moved: Float32Array;
  radius: number;
};

const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

/** Cuts the rings out of the face: the pieces of each ring that have ink on them. */
function rings(face: ImageData): Ring[] {
  const read = (x: number, y: number, channel: number) => {
    const u = Math.min(face.width - 1.001, Math.max(0, (x / WIDE) * face.width - 0.5));
    const v = Math.min(face.height - 1.001, Math.max(0, (y / HIGH) * face.height - 0.5));
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const at = (a: number, b: number) => face.data[(b * face.width + a) * 4 + channel];
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * (u - i);
    const low = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * (u - i);
    return (top + (low - top) * (v - j)) / 255;
  };

  const found: Ring[] = [];
  for (let radius = SPACE * 0.6; radius < 460; radius += SPACE) {
    const count = Math.max(20, Math.round((radius * Math.PI * 2) / 2.5));
    let piece: number[] = [];
    const close = () => {
      if (piece.length > 15)
        found.push({
          points: new Float32Array(piece),
          moved: new Float32Array((piece.length / 5) * 2),
          radius,
        });
      piece = [];
    };
    for (let k = 0; k <= count; k++) {
      const turn = (k / count) * Math.PI * 2 - Math.PI;
      const [nx, ny] = [Math.cos(turn), Math.sin(turn)];
      const x = EAR.x + radius * 0.9 * nx;
      const y = EAR.y + radius * ny;
      const inside = x >= 0 && x <= WIDE && y >= 0 && y <= HIGH ? read(x, y, 1) : 0;
      const width = inside * (THIN + (SPACE * 0.9 - THIN) * read(x, y, 0));
      if (width > 0.08) piece.push(x, y, nx, ny, width);
      else close();
    }
    close();
  }
  return found;
}

/**
 * The rings spread once from the ear when the page is first opened. Near the pointer they bend a
 * little and settle again, and a press sends one wave through them. Nothing runs in between.
 */
export function Portrait({ alt }: { alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sheet = canvas.current;
    const pen = sheet?.getContext("2d");
    if (!sheet || !pen) return;
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)");

    let art: Ring[] = [];
    let frame = 0;
    let last = 0;
    let spread = drawn || quiet.matches ? Infinity : 0;
    // The pointer, where the bend is on its way after it, and how strong the bend is.
    const aim = { x: EAR.x, y: EAR.y, near: 0 };
    const bend = { x: EAR.x, y: EAR.y, strength: 0, time: 0 };
    let waves: { x: number; y: number; age: number }[] = [];

    const paint = () => {
      const scale = sheet.width / WIDE;
      pen.setTransform(scale, 0, 0, scale, 0, 0);
      pen.clearRect(0, 0, WIDE, HIGH);
      pen.fillStyle = INK;
      const reach = (spread / SPREAD) * 520;
      for (const { points, moved, radius } of art) {
        const grown = smooth((reach - radius) / 90);
        if (!grown) break;
        const total = points.length / 5;
        for (let i = 0; i < total; i++) {
          const x = points[i * 5];
          const y = points[i * 5 + 1];
          let push = 0;
          if (bend.strength > 0.002) {
            const far = Math.hypot(x - bend.x, y - bend.y);
            if (far < 130)
              push +=
                bend.strength *
                3.4 *
                Math.exp(-((far / 46) ** 2)) *
                Math.cos(far / 11 - bend.time * 2.6);
          }
          for (const wave of waves) {
            const far = Math.hypot(x - wave.x, y - wave.y) - wave.age * 230;
            if (Math.abs(far) < 60)
              push +=
                3 *
                Math.exp(-((far / 28) ** 2)) *
                Math.cos(far / 13) *
                smooth(wave.age / 0.12) *
                (1 - smooth(wave.age / 1.5));
          }
          moved[i * 2] = x + points[i * 5 + 2] * push;
          moved[i * 2 + 1] = y + points[i * 5 + 3] * push;
        }
        pen.beginPath();
        for (let side = 1; side >= -1; side -= 2)
          for (let k = 0; k < total; k++) {
            const i = side > 0 ? k : total - 1 - k;
            const half = (points[i * 5 + 4] * grown * side) / 2;
            const x = moved[i * 2] + points[i * 5 + 2] * half;
            const y = moved[i * 2 + 1] + points[i * 5 + 3] * half;
            if (side > 0 && !k) pen.moveTo(x, y);
            else pen.lineTo(x, y);
          }
        pen.fill();
      }
    };

    const tick = (now: number) => {
      const passed = last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      if (spread < SPREAD) spread += passed;
      else if (spread !== Infinity) {
        spread = Infinity;
        drawn = true;
      }
      const follow = 1 - Math.exp(-passed / 0.09);
      bend.x += (aim.x - bend.x) * follow;
      bend.y += (aim.y - bend.y) * follow;
      bend.strength += (aim.near - bend.strength) * (1 - Math.exp(-passed / 0.28));
      bend.time += passed;
      waves = waves.filter((wave) => (wave.age += passed) < 1.5);
      paint();
      const busy = spread !== Infinity || bend.strength > 0.002 || aim.near || waves.length;
      frame = busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame || !art.length) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };

    const place = (event: PointerEvent) => {
      const box = sheet.getBoundingClientRect();
      return {
        x: ((event.clientX - box.left) / box.width) * WIDE,
        y: ((event.clientY - box.top) / box.height) * HIGH,
      };
    };
    let rest = 0;
    const leave = () => {
      aim.near = 0;
    };
    const move = (event: PointerEvent) => {
      if (quiet.matches || event.pointerType === "touch") return;
      Object.assign(aim, place(event), { near: 1 });
      // The bend starts where the pointer comes in, and settles when the pointer rests.
      if (bend.strength < 0.01) Object.assign(bend, { x: aim.x, y: aim.y });
      window.clearTimeout(rest);
      rest = window.setTimeout(leave, 260);
      wake();
    };
    const press = (event: PointerEvent) => {
      if (quiet.matches) return;
      waves.push({ ...place(event), age: 0 });
      wake();
    };

    const fit = () => {
      const dense = Math.min(3, window.devicePixelRatio || 1);
      const wide = sheet.getBoundingClientRect().width * dense;
      sheet.width = Math.round(wide);
      sheet.height = Math.round((wide * HIGH) / WIDE);
      if (!frame && art.length) paint();
    };
    const size = new ResizeObserver(fit);

    const face = new Image();
    face.src = "/portrait.png";
    let gone = false;
    face.decode().then(
      () => {
        if (gone) return;
        const copy = document.createElement("canvas");
        copy.width = face.width;
        copy.height = face.height;
        const reader = copy.getContext("2d", { willReadFrequently: true });
        if (!reader) return;
        reader.drawImage(face, 0, 0);
        art = rings(reader.getImageData(0, 0, face.width, face.height));
        fit();
        size.observe(sheet);
        wake();
      },
      () => {},
    );

    sheet.addEventListener("pointermove", move);
    sheet.addEventListener("pointerleave", leave);
    sheet.addEventListener("pointerdown", press);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(rest);
      size.disconnect();
      sheet.removeEventListener("pointermove", move);
      sheet.removeEventListener("pointerleave", leave);
      sheet.removeEventListener("pointerdown", press);
    };
  }, []);

  return (
    <>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element -- the same drawing, for readers without scripts */}
        <img className="plain-portrait" src="/portrait.svg" alt={alt} width={WIDE} height={HIGH} />
      </noscript>
      <canvas
        ref={canvas}
        className="plain-portrait"
        role="img"
        aria-label={alt}
        width={WIDE}
        height={HIGH}
      />
    </>
  );
}
