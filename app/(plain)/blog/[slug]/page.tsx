import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Connected } from "@/components/blog/Connected";
import { Contents } from "@/components/blog/Contents";
import { PostTitle } from "@/components/blog/PostTitle";
import { allPosts, formatDate, neighbours, seriesParts } from "@/lib/blog";
import { renderPost } from "@/lib/render-post";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return allPosts().map(({ slug }) => ({ slug }));
}

async function find(params: Props["params"]) {
  const { slug } = await params;
  return allPosts().find((post) => post.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, description } = await find(params);
  return { title, description: description ?? title };
}

export default async function PostPage({ params }: Props) {
  const post = await find(params);
  const { content, headings } = await renderPost(post);
  const parts = post.series && !post.unlisted ? seriesParts(post.series) : [];
  const { older, newer } = neighbours(post.slug);
  return (
    <ViewTransition enter="plain-text" default="none">
      <article className="plain-post">
        <div className="plain-post-top">
          {post.series && (
            <p>
              {post.series}, part {post.part}
            </p>
          )}
          <h1>
            <PostTitle post={post} />
          </h1>
          {post.description && <p className="plain-subtitle">{post.description}</p>}
          <p>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {!post.unlisted &&
              post.categories.map((c) => (
                <span key={c.slug}>
                  {" · "}
                  <Link href={`/blog/category/${c.slug}`}>{c.name}</Link>
                </span>
              ))}
            {post.draft && " · Draft, only in this preview"}
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- pictures come from a post's text, with no known size */}
          {post.image && <img src={post.image} alt={post.imageAlt ?? ""} />}
        </div>
        {headings.length > 1 && <Contents headings={headings} />}
        <Connected>
          {content}
          {parts.length > 1 && (
            <nav className="plain-parts" aria-label={post.series}>
              <h2>{post.series}</h2>
              <ol>
                {parts.map((part) => (
                  <li key={part.slug} value={part.part}>
                    {part.slug === post.slug ? (
                      part.title
                    ) : (
                      <Link href={`/blog/${part.slug}`}>{part.title}</Link>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {(older || newer) && (
            <nav className="plain-more" aria-label="Other posts">
              {newer && (
                <Link href={`/blog/${newer.slug}`}>
                  <small>Newer</small>
                  <PostTitle post={newer} />
                </Link>
              )}
              {older && (
                <Link href={`/blog/${older.slug}`}>
                  <small>Older</small>
                  <PostTitle post={older} />
                </Link>
              )}
            </nav>
          )}
        </Connected>
      </article>
    </ViewTransition>
  );
}
