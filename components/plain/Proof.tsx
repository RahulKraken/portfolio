"use client";

import { useRef } from "react";

/** A small picture that grows to fill the window when it is opened, from where it stands. */
export function Proof({ src, alt }: { src: string; alt: string }) {
  const small = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const big = useRef<HTMLImageElement>(null);

  /** The big picture moved back over the small one. */
  function home() {
    const from = small.current!.getBoundingClientRect();
    const to = big.current!;
    const x = from.left + from.width / 2 - window.innerWidth / 2;
    const y = from.top + from.height / 2 - window.innerHeight / 2;
    return `translate(${x}px, ${y}px) scale(${from.width / to.offsetWidth})`;
  }

  function open() {
    const { style } = big.current!;
    dialog.current!.showModal();
    // Put it over the small picture at once, let the browser see that, and only then let it move.
    style.transition = "none";
    style.transform = home();
    big.current!.getBoundingClientRect();
    style.transition = "";
    style.transform = "none";
    dialog.current!.dataset.open = "";
  }

  function close() {
    delete dialog.current!.dataset.open;
    big.current!.style.transform = home();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) dialog.current!.close();
  }

  return (
    <>
      <button ref={small} type="button" className="plain-proof" onClick={open}>
        {/* eslint-disable-next-line @next/next/no-img-element -- size isn't known from the text file */}
        <img src={src} alt={alt} loading="lazy" />
      </button>
      <dialog
        ref={dialog}
        className="plain-proof-big"
        aria-label={alt}
        onClick={close}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onTransitionEnd={(event) => {
          if (event.target === big.current && !("open" in dialog.current!.dataset))
            dialog.current!.close();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
        <img ref={big} src={src} alt={alt} />
      </dialog>
    </>
  );
}
