import type { Metadata } from "next";
import { PostList } from "@/components/blog/PostList";
import { listedPosts } from "@/lib/blog";

export const metadata: Metadata = { title: "Blog", description: "Blog." };

export default function BlogPage() {
  const posts = listedPosts();
  return (
    <div className="plain-blog">
      <h1>Blog</h1>
      {posts.some((post) => post.draft) && (
        <p className="plain-filter">Preview. Some posts here are drafts and not on the live site.</p>
      )}
      <PostList posts={posts} />
    </div>
  );
}
