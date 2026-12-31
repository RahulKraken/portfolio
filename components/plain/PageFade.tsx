import { ViewTransition } from "react";

/**
 * One page fades out and the next fades in. A template puts this around every page, since a
 * template is made anew whenever the page under it changes.
 */
export function PageFade({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="plain-page-in" exit="plain-page-out" default="none">
      {children}
    </ViewTransition>
  );
}
