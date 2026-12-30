"use client";

import { useState } from "react";

const folded = (number: string) => `note-${number}`;

/**
 * A note's number, with the note in the right margin beside its line. Without room for a margin
 * the number unfolds a copy below the paragraph instead.
 */
export function SideNote({ number, children }: { number: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="plain-note-number"
        data-part={`note-${number}`}
        aria-label={`Note ${number}`}
        aria-controls={folded(number)}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          document.getElementById(folded(number))?.toggleAttribute("data-open", !open);
        }}
      >
        {number}
      </button>
      <small className="plain-note" data-part={`note-${number}`}>
        <sup>{number}</sup> {children}
      </small>
    </>
  );
}

export function FoldedNote({ number, children }: { number: string; children: React.ReactNode }) {
  return (
    <aside id={folded(number)} className="plain-fold plain-note-folded">
      <div>
        <sup>{number}</sup> {children}
      </div>
    </aside>
  );
}
