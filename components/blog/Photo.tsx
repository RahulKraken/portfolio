"use client";

import { useEffect, useRef, useState } from "react";

/** A picture that fades in once it has arrived, over a pale place of the right size. */
export function Photo({ alt = "", ...rest }: React.ComponentProps<"img">) {
  const image = useRef<HTMLImageElement>(null);
  const [waiting, setWaiting] = useState(false);

  // Without scripts, or when the picture is already there, it simply shows.
  useEffect(() => {
    if (image.current && !image.current.complete) setWaiting(true);
  }, []);

  return (
    // eslint-disable-next-line @next/next/no-img-element -- pictures come from a post's text
    <img
      ref={image}
      alt={alt}
      {...rest}
      data-waiting={waiting || undefined}
      onLoad={() => setWaiting(false)}
      onError={() => setWaiting(false)}
    />
  );
}
