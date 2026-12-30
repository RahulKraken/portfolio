"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Heading } from "@/lib/post-layout";
import { follow, weights } from "@/lib/motion";
import { fold } from "./fold";
import { scrollToElement } from "./scroll";

/** The id of the article itself, so the first line of the contents is where a post begins. */
const TOP = "top";

/**
 * Stays at the left, with one dot that slides to the section being read.
 * Without room for that, it folds above the text.
 */
export function Contents({ headings: sections }: { headings: Heading[] }) {
  const headings = useMemo(() => [{ id: TOP, text: "Introduction" }, ...sections], [sections]);
  const nav = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<string>();
  const dot = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const folded = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const foldId = useId();

  useEffect(() => {
    let motion: ReturnType<typeof follow> | undefined;
    const slide = (top: number) => {
      if (motion) return motion.to(top);
      motion = follow(top, weights.middle, (at) => {
        if (dot.current) dot.current.style.transform = `translateY(${at}px)`;
      });
      motion.put(top);
    };
    const mark = () => {
      const passed = headings.filter(
        ({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160,
      );
      const id = passed.at(-1)?.id;
      setCurrent(id);
      const link = id && nav.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`);
      if (link) slide(link.offsetTop);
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
          <a
            href={`#${id}`}
            data-id={id}
            aria-current={id === current || undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey) return;
              event.preventDefault();
              scrollToElement(document.getElementById(id));
              history.pushState(null, "", `#${id}`);
            }}
          >
            {text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="plain-contents">
      <nav ref={nav} aria-label="Contents">
        <span
          ref={dot}
          className="plain-contents-dot"
          data-on={current ? true : undefined}
          aria-hidden
        />
        {list}
      </nav>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={foldId}
        onClick={() => {
          setOpen(!open);
          fold(folded.current, !open, button.current);
        }}
      >
        Contents
      </button>
      <div ref={folded} id={foldId} className="plain-fold">
        <div>{list}</div>
      </div>
    </div>
  );
}
