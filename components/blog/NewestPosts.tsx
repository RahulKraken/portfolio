import { Card } from "./Card";
import { Cover, hasCover } from "./Cover";
import { PostTitle } from "./PostTitle";
import { formatDate, listedPosts } from "@/lib/blog";

/** The three newest posts that have a picture. */
export function NewestPosts() {
  const posts = listedPosts().filter(hasCover).slice(0, 3);
  if (!posts.length) return null;
  return (
    <ul className="plain-cards">
      {posts.map((post) => (
        <li key={post.slug}>
          <Card href={`/blog/${post.slug}`}>
            <Cover post={post} />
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
