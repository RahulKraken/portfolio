import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostList } from "@/components/blog/PostList";
import { allTags, listedPosts, tagName } from "@/lib/blog";

type Props = { params: Promise<{ tag: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return allTags().map((tag) => ({ tag }));
}

async function find(params: Props["params"]) {
  const { tag } = await params;
  return allTags().find((t) => t === tag) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = tagName(await find(params));
  return { title: `Blog: ${name}`, description: `Blog: ${name}.` };
}

export default async function TagPage({ params }: Props) {
  const tag = await find(params);
  return (
    <div className="plain-blog">
      <h1>Blog</h1>
      <p className="plain-filter">
        {tagName(tag)} <Link href="/blog">Show all</Link>
      </p>
      <PostList posts={listedPosts(tag)} />
    </div>
  );
}
