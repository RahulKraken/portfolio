"use client";

import { useId, useState } from "react";

/** Sits in the right margin beside its line. Without room for a margin, its number opens it. */
export function SideNote({ number, children }: { number: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      {/* A word joiner, so the number never starts a line on its own. */}
      {"\u2060"}
      <button
        type="button"
        className="plain-note-number"
        data-part={`note-${number}`}
        aria-label={`Note ${number}`}
        aria-controls={id}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {number}
      </button>
      <small
        id={id}
        className="plain-note"
        data-part={`note-${number}`}
        data-open={open || undefined}
      >
        <sup>{number}</sup> {children}
      </small>
    </>
  );
}
