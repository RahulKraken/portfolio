import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Connected } from "@/components/blog/Connected";
import { Contents } from "@/components/blog/Contents";
import { CoverMotion } from "@/components/blog/Cover";
import { Photo } from "@/components/blog/Photo";
import { PostTitle } from "@/components/blog/PostTitle";
import { Tags } from "@/components/blog/Tags";
import { allPosts, formatDate, neighbours } from "@/lib/blog";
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
  const { content, headings, picture } = await renderPost(post);
  const { older, newer } = neighbours(post.slug);
  return (
    <article id="top" className="plain-post">
      <div className="plain-post-top">
        <h1>
          <PostTitle post={post} />
        </h1>
        {post.description && <p className="plain-subtitle">{post.description}</p>}
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <Tags post={post} />
        {post.image && (
          <CoverMotion post={post} size="big">
            <Photo src={post.image} alt={post.imageAlt} />
          </CoverMotion>
        )}
        {picture && (
          <CoverMotion post={post} size="big">
            {picture}
          </CoverMotion>
        )}
      </div>
      {headings.length > 1 && <Contents headings={headings} />}
      <Connected>
        {content}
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
  );
}
