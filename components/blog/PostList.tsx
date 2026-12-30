import Link from "next/link";
import { ViewTransition } from "react";
import { PostTitle } from "./PostTitle";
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
              <p>
                {names(entry.parts)}
                {entry.parts.every((post) => post.draft) && " · Draft, only in this preview"}
              </p>
              <ol>
                {entry.parts.map((post) => (
                  <li key={post.slug} value={post.part}>
                    <Link href={`/blog/${post.slug}`}>
                      <PostTitle post={post} />
                    </Link>
                    {post.draft && !entry.parts.every((p) => p.draft) && " (draft)"}
                  </li>
                ))}
              </ol>
            </div>
          </li>
        ) : (
          // In another category the same row slides to its new place.
          <ViewTransition
            key={entry.slug}
            name={`row-${entry.slug}`}
            share="plain-row"
            default="none"
          >
            <li>
              <time dateTime={entry.date}>{formatDate(entry.date)}</time>
              <div>
                <h2>
                  <Link href={`/blog/${entry.slug}`}>
                    <PostTitle post={entry} />
                  </Link>
                </h2>
                {entry.description && <p className="plain-subtitle">{entry.description}</p>}
                <p>
                  {names([entry])}
                  {entry.draft && " · Draft, only in this preview"}
                </p>
              </div>
            </li>
          </ViewTransition>
        ),
      )}
    </ul>
  );
}
