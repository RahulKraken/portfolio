import { ViewTransition } from "react";
import type { Post } from "@/lib/blog";

/**
 * A post's title, wherever it stands. Going from one page to another, the title that was clicked
 * travels to its place on the new page.
 */
export function PostTitle({ post }: { post: Post }) {
  return (
    <ViewTransition name={`title-${post.slug}`} share="plain-title" default="none">
      <span className="plain-title">
        {post.title}
      </span>
    </ViewTransition>
  );
}
