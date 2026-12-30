import Link from "next/link";
import { tagName, type Post } from "@/lib/blog";

/** Small and grey. A tag opens the list with only its posts. */
export function Tags({ post }: { post: Post }) {
  return (
    <p className="plain-tags">
      {post.tags.map((tag) => (
        <Link key={tag} href={`/blog/tag/${tag}`}>
          {tagName(tag)}
        </Link>
      ))}
    </p>
  );
}
