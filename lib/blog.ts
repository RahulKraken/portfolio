import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export type Post = {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** Place among posts of the same day, counted from the top of the list. */
  order: number;
  description?: string;
  /** Picture under the title, like /blog/picture.png, and the words that describe it. */
  image?: string;
  imageAlt?: string;
  /** Or a drawing under the title, by its name in lib/render-post.ts. */
  picture?: string;
  tags: string[];
  /** Shows in previews only. */
  draft: boolean;
  /** `_name.mdx`: opens at its own address in previews, never listed, never live. */
  unlisted: boolean;
  format: "md" | "mdx";
  body: string;
};

const folder = path.join(process.cwd(), "content/blog");

/** Drafts show in previews and on localhost, never on the live site. */
const showDrafts = process.env.VERCEL_ENV !== "production";

function parse(file: string): Post {
  const fail = (why: string): never => {
    throw new Error(`content/blog/${file}: ${why}`);
  };

  const text = readFileSync(path.join(folder, file), "utf8").replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text);
  if (!match) return fail("start the file with title, date and tags between two --- lines");

  const fields: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const colon = line.indexOf(":");
    if (colon < 1) continue;
    fields[line.slice(0, colon).trim()] = line
      .slice(colon + 1)
      .trim()
      .replace(/^(["'])(.*)\1$/, "$2");
  }

  if (!fields.title) fail("title is missing");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date ?? "") || Number.isNaN(Date.parse(fields.date)))
    fail("date has to look like 2027-01-31");
  if (!/^\d*$/.test(fields.order ?? "")) fail("order has to be a whole number");

  const tags = (fields.tags ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  if (!tags.length) fail("tags is missing");

  return {
    slug: file.replace(/\.mdx?$/, ""),
    title: fields.title.replaceAll("'", "’"),
    date: fields.date,
    order: Number(fields.order || 0),
    description: fields.description || undefined,
    image: fields.image || undefined,
    imageAlt: fields.imageAlt || undefined,
    picture: fields.picture || undefined,
    tags,
    draft: fields.draft === "true",
    unlisted: file.startsWith("_"),
    format: file.endsWith(".mdx") ? "mdx" : "md",
    body: text.slice(match[0].length),
  };
}

/** Everything that has a page, newest first. */
export function allPosts(): Post[] {
  return readdirSync(folder)
    .filter((file) => /\.mdx?$/.test(file) && file !== "README.md")
    .map(parse)
    .filter((post) => showDrafts || !(post.draft || post.unlisted))
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || a.order - b.order || a.title.localeCompare(b.title),
    );
}

export function listedPosts(tag?: string): Post[] {
  return allPosts().filter((post) => !post.unlisted && (!tag || post.tags.includes(tag)));
}

export const allTags = () => [...new Set(listedPosts().flatMap((post) => post.tags))];

/** "rabbit-holes" in a post and in an address, "rabbit holes" on the page. */
export const tagName = (tag: string) => tag.replaceAll("-", " ");

/** The posts written just before and just after this one. */
export function neighbours(slug: string): { older?: Post; newer?: Post } {
  const posts = listedPosts();
  const at = posts.findIndex((post) => post.slug === slug);
  return at < 0 ? {} : { older: posts[at + 1], newer: posts[at - 1] };
}

/** The photo a post opens with: the one under its title, or else the first in its text. */
export const cover = (post: Post) => post.image ?? /!\[[^\]]*\]\((\S+?)[\s)]/.exec(post.body)?.[1];

export function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
