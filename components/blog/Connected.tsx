"use client";

import { useRef } from "react";
import { scrollToElement } from "./scroll";

const PARTS = '[data-part], [id^="part-"], a[href^="#part-"]';

/** What a thing is a part of. Two things with the same name belong together. */
const key = (element: Element) =>
  element.getAttribute("data-part") || element.id || (element.getAttribute("href") ?? "").slice(1);

/**
 * Lights up things that belong together when either one is pointed at, focused, or tapped:
 * a side note and its number, or `[a word](#part-name)` and the part of a drawing with
 * `id="part-name"`.
 */
export function Connected({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  function light(target: EventTarget | null) {
    const part = target instanceof Element ? target.closest(PARTS) : null;
    const name = part && key(part);
    root.current?.querySelectorAll(PARTS).forEach((element) => {
      element.toggleAttribute("data-lit", !!name && key(element) === name);
    });
  }

  return (
    <div
      ref={root}
      className="plain-post-body"
      onPointerOver={(event) => light(event.target)}
      onPointerLeave={(event) => event.pointerType === "mouse" && light(null)}
      onFocus={(event) => light(event.target)}
      onBlur={() => light(null)}
      onClick={(event) => {
        const link = (event.target as Element).closest('a[href^="#part-"]');
        if (!link) return;
        event.preventDefault();
        const name = key(link);
        const part = root.current?.querySelector(`[id="${name}"], svg [data-part="${name}"]`);
        scrollToElement(part ?? null, "nearest");
      }}
    >
      {children}
    </div>
  );
}
