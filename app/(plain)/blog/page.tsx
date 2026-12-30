import type { Metadata } from "next";
import { CategoryLinks } from "@/components/blog/CategoryLinks";
import { PostList } from "@/components/blog/PostList";
import { listedPosts } from "@/lib/blog";

export const metadata: Metadata = { title: "Blog", description: "Blog." };

export default function BlogPage() {
  return (
    <>
      <h1>Blog</h1>
      <CategoryLinks />
      <PostList posts={listedPosts()} />
    </>
  );
}
