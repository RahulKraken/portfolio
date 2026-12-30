"use client";

import { useId, useRef, useState } from "react";
import { fold } from "./fold";

/** A question that not every reader has. It stands in the text as one line, and unfolds its answer. */
export function More({ ask, children }: { ask: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const folded = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  return (
    <div className="plain-ask">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen(!open);
          fold(folded.current, !open, button.current);
        }}
      >
        {ask}
      </button>
      <div ref={folded} id={id} className="plain-fold">
        <div>{children}</div>
      </div>
    </div>
  );
}
