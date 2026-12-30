import { createElement } from "react";
import { Card } from "./Card";
import { Photo } from "./Photo";
import { PostTitle } from "./PostTitle";
import { cover, formatDate, listedPosts } from "@/lib/blog";
import { pictures } from "@/lib/pictures";

/** The three newest posts that have a picture, each with a piece of it. */
export function NewestPosts() {
  const posts = listedPosts()
    .filter((post) => post.picture || cover(post))
    .slice(0, 3);
  if (!posts.length) return null;
  return (
    <ul className="plain-cards">
      {posts.map((post) => (
        <li key={post.slug}>
          <Card href={`/blog/${post.slug}`}>
            <div className="plain-card-picture">
              {post.picture ? (
                createElement(pictures[post.picture])
              ) : (
                <Photo src={cover(post)} alt="" loading="lazy" />
              )}
            </div>
            <h2>
              <PostTitle post={post} />
            </h2>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </Card>
        </li>
      ))}
    </ul>
  );
}
