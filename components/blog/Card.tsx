"use client";

import Link from "next/link";
import { createContext, useState, useSyncExternalStore } from "react";

/** Inside a card a drawing has no button and no caption, and moves while this is true. */
export const InCard = createContext<boolean | undefined>(undefined);

const TOUCH = "(hover: none)";
const subscribe = (change: () => void) => {
  const list = window.matchMedia(TOUCH);
  list.addEventListener("change", change);
  return () => list.removeEventListener("change", change);
};

/** Awake under the pointer or the focus. Where nothing hovers, always. */
function useAwake() {
  const [over, setOver] = useState(false);
  const touch = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(TOUCH).matches,
    () => false,
  );
  return {
    awake: over || touch,
    wakes: {
      onPointerEnter: () => setOver(true),
      onPointerLeave: () => setOver(false),
      onFocus: () => setOver(true),
      onBlur: () => setOver(false),
    },
  };
}

/** A link to a post, with a picture that moves while the link is pointed at. */
export function Card({ href, children }: { href: string; children: React.ReactNode }) {
  const { awake, wakes } = useAwake();
  return (
    <Link href={href} {...wakes}>
      <InCard value={awake}>{children}</InCard>
    </Link>
  );
}

/** The same for a row that holds more links than one. */
export function Row({ children }: { children: React.ReactNode }) {
  const { awake, wakes } = useAwake();
  return (
    <li {...wakes}>
      <InCard value={awake}>{children}</InCard>
    </li>
  );
}
