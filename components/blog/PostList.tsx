import Link from "next/link";
import { blogEntries, formatDate, type Post } from "@/lib/blog";

const names = (posts: Post[]) =>
  [...new Set(posts.flatMap((post) => post.categories.map((c) => c.name)))].join(", ");

/** Date at the left, title with a small line under it. A series is one row with its parts in order. */
export function PostList({ posts }: { posts: Post[] }) {
  if (!posts.length) return <p className="plain-lead">Nothing here yet.</p>;
  return (
    <ul className="plain-posts">
      {blogEntries(posts).map((entry) =>
        "parts" in entry ? (
          <li key={`series-${entry.name}`}>
            <time dateTime={entry.date}>{formatDate(entry.date)}</time>
            <div>
              <h2>{entry.name}</h2>
              <p>{names(entry.parts)}</p>
              <ol>
                {entry.parts.map((post) => (
                  <li key={post.slug} value={post.part}>
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </li>
                ))}
              </ol>
            </div>
          </li>
        ) : (
          <li key={entry.slug}>
            <time dateTime={entry.date}>{formatDate(entry.date)}</time>
            <div>
              <h2>
                <Link href={`/blog/${entry.slug}`}>{entry.title}</Link>
              </h2>
              <p>{names([entry])}</p>
            </div>
          </li>
        ),
      )}
    </ul>
  );
}
