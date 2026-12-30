"use client";

import { useRef } from "react";
import { follow, weights } from "@/lib/motion";

/** A small picture that grows to fill the window when it is opened, from where it stands. */
export function Proof({ src, alt }: { src: string; alt: string }) {
  const small = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const big = useRef<HTMLImageElement>(null);
  const open = useRef(false);

  const motion = useRef<ReturnType<typeof follow>>(undefined);

  /** Places the big picture between the small one, at 0, and the middle of the window, at 1. */
  function show(at: number) {
    const to = big.current;
    if (!to || !small.current || !dialog.current?.open) return;
    const from = small.current.getBoundingClientRect();
    const left = 1 - at;
    const x = (from.left + from.width / 2 - window.innerWidth / 2) * left;
    const y = (from.top + from.height / 2 - window.innerHeight / 2) * left;
    const size = 1 + (from.width / to.offsetWidth - 1) * left;
    to.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    dialog.current.style.setProperty("--open", String(at));
    if (!at && !open.current) dialog.current.close();
  }

  function turn(on: boolean) {
    open.current = on;
    motion.current ??= follow(0, weights.heavy, show);
    if (on && !dialog.current!.open) {
      dialog.current!.showModal();
      show(0);
    }
    motion.current.to(on ? 1 : 0);
  }

  return (
    <>
      <button ref={small} type="button" className="plain-proof" onClick={() => turn(true)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- size isn't known from the text file */}
        <img src={src} alt={alt} loading="lazy" />
      </button>
      <dialog
        ref={dialog}
        className="plain-proof-big"
        aria-label={alt}
        onClick={() => turn(!open.current)}
        onCancel={(event) => {
          event.preventDefault();
          turn(false);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
        <img ref={big} src={src} alt={alt} />
      </dialog>
    </>
  );
}
