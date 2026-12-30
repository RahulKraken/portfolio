"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/post-layout";

/** Stays at the left and marks the section being read. Without room for that, it folds above the text. */
export function Contents({ headings }: { headings: Heading[] }) {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    const mark = () => {
      const passed = headings.filter(
        ({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 140,
      );
      setCurrent(passed.at(-1)?.id);
    };
    mark();
    window.addEventListener("scroll", mark, { passive: true });
    window.addEventListener("resize", mark);
    return () => {
      window.removeEventListener("scroll", mark);
      window.removeEventListener("resize", mark);
    };
  }, [headings]);

  const list = (
    <ol>
      {headings.map(({ id, text }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={id === current || undefined}>
            {text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="plain-contents">
      <nav aria-label="Contents">{list}</nav>
      <details>
        <summary>Contents</summary>
        {list}
      </details>
    </div>
  );
}
