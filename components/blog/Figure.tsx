/** A drawing written straight into a post, with a numbered caption. */
export function Figure({ caption, children }: { caption?: string; children: React.ReactNode }) {
  return (
    <figure>
      {children}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
