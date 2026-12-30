"use client";

import Link from "next/link";
import { createContext, useState, useSyncExternalStore } from "react";

/** Inside a card a drawing shows one piece of itself, without a button, and moves while this is true. */
export const InCard = createContext<boolean | undefined>(undefined);

const TOUCH = "(hover: none)";
const subscribe = (change: () => void) => {
  const list = window.matchMedia(TOUCH);
  list.addEventListener("change", change);
  return () => list.removeEventListener("change", change);
};

/** A link to a post. Its picture wakes under the pointer. Where nothing hovers, it moves on screen. */
export function Card({ href, children }: { href: string; children: React.ReactNode }) {
  const [over, setOver] = useState(false);
  const touch = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(TOUCH).matches,
    () => false,
  );
  return (
    <Link
      href={href}
      onPointerEnter={() => setOver(true)}
      onPointerLeave={() => setOver(false)}
      onFocus={() => setOver(true)}
      onBlur={() => setOver(false)}
    >
      <InCard value={over || touch}>{children}</InCard>
    </Link>
  );
}
