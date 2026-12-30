import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryLinks } from "@/components/blog/CategoryLinks";
import { PostList } from "@/components/blog/PostList";
import { categories, listedPosts } from "@/lib/blog";

type Props = { params: Promise<{ category: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.filter((c) => listedPosts(c.slug).length).map((c) => ({ category: c.slug }));
}

async function find(params: Props["params"]) {
  const { category } = await params;
  return categories.find((c) => c.slug === category) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await find(params);
  return { title: name, description: `${name}.` };
}

export default async function CategoryPage({ params }: Props) {
  const { name, slug } = await find(params);
  return (
    <>
      <h1>{name}</h1>
      <CategoryLinks current={slug} />
      <PostList posts={listedPosts(slug)} />
    </>
  );
}
