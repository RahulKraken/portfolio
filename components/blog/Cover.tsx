import { createElement } from "react";
import { Photo } from "./Photo";
import { Shared } from "./Shared";
import { cover, type Post } from "@/lib/blog";
import { pictures } from "@/lib/pictures";

/** Holds a post's opening picture. Between two pages the picture grows or shrinks to its new place. */
export function CoverMotion({
  post,
  size,
  children,
}: {
  post: Post;
  size: "small" | "big";
  children: React.ReactNode;
}) {
  return (
    <div className="plain-stage" data-picture={post.slug}>
      <Shared
        name={`picture-${post.slug}`}
        share={`plain-picture ${size}${post.picture ? "" : " photo"}`}
        live={post.slug}
      >
        <div className="plain-frame">{children}</div>
      </Shared>
    </div>
  );
}

/** Whether a post has an opening picture, a drawing or a photo. */
export const hasCover = (post: Post) => !!(post.picture || cover(post));

/** The picture a post opens with, small. */
export function Cover({ post }: { post: Post }) {
  return (
    <div className="plain-cover">
      <CoverMotion post={post} size="small">
        {post.picture ? (
          createElement(pictures[post.picture])
        ) : (
          <Photo src={cover(post)} alt="" loading="lazy" />
        )}
      </CoverMotion>
    </div>
  );
}
