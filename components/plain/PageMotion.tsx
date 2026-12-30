"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import { scrollToElement } from "@/components/blog/scroll";

/** The page on the screen, which during Back is not yet the one in the address bar. */
let current = "";

/** Set while Back or Forward is bringing a page in. */
let returning = false;

/** Where each page was left, so going back returns to the same line. */
const places = new Map<string, number>();

/**
 * Gives the browser's Back and Forward the same movement as a link. React draws a page change
 * that starts inside a popstate event at once, without its ViewTransition, so the event is held
 * back for a moment and handed on from outside it.
 */
export function PageMotion() {
  const path = usePathname();

  useLayoutEffect(() => {
    if (returning && path !== current)
      window.scrollTo({ top: places.get(path) ?? 0, behavior: "instant" });
    returning = false;
    current = path;
  }, [path]);

  useEffect(() => {
    let handingOn = false;

    const go = (event: PopStateEvent & { hasUAVisualTransition?: boolean }) => {
      if (handingOn) return;
      if (window.location.pathname === current) {
        const place = decodeURIComponent(window.location.hash.slice(1)) || "content";
        scrollToElement(document.getElementById(place));
        return;
      }
      returning = true;
      // A swipe back on a phone has already moved the page.
      if (event.hasUAVisualTransition) return;
      event.stopImmediatePropagation();
      const { state } = event;
      setTimeout(() => {
        handingOn = true;
        window.dispatchEvent(new PopStateEvent("popstate", { state }));
        handingOn = false;
      });
    };
    const remember = () => {
      if (window.location.pathname === current && !returning) places.set(current, window.scrollY);
    };
    const release = () => {
      window.history.scrollRestoration = "auto";
    };

    window.history.scrollRestoration = "manual";
    // Capture comes before the router's own listener.
    window.addEventListener("popstate", go, { capture: true });
    window.addEventListener("scroll", remember, { passive: true });
    window.addEventListener("pagehide", release);
    return () => {
      release();
      window.removeEventListener("popstate", go, { capture: true });
      window.removeEventListener("scroll", remember);
      window.removeEventListener("pagehide", release);
    };
  }, []);

  return null;
}
