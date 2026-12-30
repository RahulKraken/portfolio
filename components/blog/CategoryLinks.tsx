import Link from "next/link";
import { categories, listedPosts } from "@/lib/blog";

/** Every category by name. A name becomes a link once it has a post. */
export function CategoryLinks({ current }: { current?: string }) {
  const used = new Set(listedPosts().flatMap((post) => post.categories.map((c) => c.slug)));
  return (
    <ul className="plain-categories" aria-label="Categories">
      {categories.map((c) => (
        <li key={c.slug}>
          {used.has(c.slug) ? (
            <Link
              href={`/blog/category/${c.slug}`}
              aria-current={c.slug === current ? "page" : undefined}
            >
              {c.name}
            </Link>
          ) : (
            c.name
          )}
        </li>
      ))}
    </ul>
  );
}
