/** Moves to a place on the page, gliding there unless the reader asked for less motion. */
export function scrollToElement(element: Element | null, block: ScrollLogicalPosition = "start") {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element?.scrollIntoView({ behavior: still ? "auto" : "smooth", block });
}
