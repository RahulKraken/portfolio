import Link from "next/link";
import { ViewTransition } from "react";
import { PostTitle } from "./PostTitle";
import { Tags } from "./Tags";
import { formatDate, type Post } from "@/lib/blog";

/** One flat list, newest first: the date at the left, the title with its tags under it. */
export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="plain-posts">
      {posts.map((post) => (
        // When a tag narrows the list, the rows that stay slide to their new place.
        <ViewTransition key={post.slug} name={`row-${post.slug}`} share="plain-row" default="none">
          <li>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <div>
              <h2>
                <Link href={`/blog/${post.slug}`}>
                  <PostTitle post={post} />
                </Link>
              </h2>
              <Tags post={post} />
            </div>
          </li>
        </ViewTransition>
      ))}
    </ul>
  );
}
