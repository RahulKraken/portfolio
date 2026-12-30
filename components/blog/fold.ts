import { follow, weights } from "@/lib/motion";

const folds = new WeakMap<Element, ReturnType<typeof follow>>();

/**
 * Opens or closes a `.plain-fold`, and turns the mark of the button beside it. Pressed again on the
 * way, it turns around from where it is, with the speed it has.
 */
export function fold(element: HTMLElement | null, open: boolean, button?: HTMLElement | null) {
  if (!element) return;
  let motion = folds.get(element);
  if (!motion) {
    motion = follow(open ? 0 : 1, weights.middle, (at) => {
      element.style.setProperty("--open", String(at));
      element.style.gridTemplateRows = `${at}fr`;
      button?.style.setProperty("--open", String(at));
      element.style.visibility = at ? "visible" : "hidden";
    });
    folds.set(element, motion);
  }
  motion.to(open ? 1 : 0);
}
