import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** Add a category by adding a line here. Order is the order on the blog page. */
export const categories = [
  { slug: "software", name: "Software" },
  { slug: "rabbit-holes", name: "Rabbit holes" },
  { slug: "electronics", name: "Electronics" },
  { slug: "track", name: "Track" },
  { slug: "music", name: "Music" },
  { slug: "physics", name: "Physics" },
] as const;

export type Category = (typeof categories)[number];

export type Post = {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  description?: string;
  /** Picture under the title, like /blog/picture.png, and the words that describe it. */
  image?: string;
  imageAlt?: string;
  categories: Category[];
  series?: string;
  part?: number;
  /** Shows in previews only. */
  draft: boolean;
  /** `_name.mdx`: opens at its own address in previews, never listed, never live. */
  unlisted: boolean;
  format: "md" | "mdx";
  body: string;
};

export type Series = { name: string; date: string; parts: Post[] };

const folder = path.join(process.cwd(), "content/blog");

/** Drafts show in previews and on localhost, never on the live site. */
const showDrafts = process.env.VERCEL_ENV !== "production";

function parse(file: string): Post {
  const fail = (why: string): never => {
    throw new Error(`content/blog/${file}: ${why}`);
  };

  const text = readFileSync(path.join(folder, file), "utf8").replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text);
  if (!match) return fail("start the file with title, date and category between two --- lines");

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

  const names = (fields.category ?? "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  if (!names.length) fail("category is missing");

  // A gap is a place still waiting for Rahul's words, so a post with one can't go live.
  if (/<Gap\b/.test(text) && fields.draft !== "true")
    fail("fill every <Gap /> before taking draft: true off");

  const part = fields.part ? Number(fields.part) : undefined;
  if (fields.series && !(part && Number.isInteger(part) && part > 0))
    fail("a post in a series needs a part number, like part: 1");

  return {
    slug: file.replace(/\.mdx?$/, ""),
    title: fields.title,
    date: fields.date,
    description: fields.description || undefined,
    image: fields.image || undefined,
    imageAlt: fields.imageAlt || undefined,
    categories: names.map(
      (name) =>
        categories.find((c) => c.name.toLowerCase() === name.toLowerCase() || c.slug === name) ??
        fail(`"${name}" is not in the category list in lib/blog.ts`),
    ),
    series: fields.series || undefined,
    part,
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
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

export function listedPosts(category?: string): Post[] {
  return allPosts().filter(
    (post) => !post.unlisted && (!category || post.categories.some((c) => c.slug === category)),
  );
}

/** The single posts written just before and just after this one. A series lists its own parts. */
export function neighbours(slug: string): { older?: Post; newer?: Post } {
  const posts = listedPosts().filter((post) => !post.series);
  const at = posts.findIndex((post) => post.slug === slug);
  return at < 0 ? {} : { older: posts[at + 1], newer: posts[at - 1] };
}

export function seriesParts(name: string, posts = listedPosts()): Post[] {
  return posts.filter((post) => post.series === name).sort((a, b) => (a.part ?? 0) - (b.part ?? 0));
}

/** One line per single post and one group per series, placed by its newest part. */
export function blogEntries(posts: Post[]): (Post | Series)[] {
  const seen = new Set<string>();
  return posts.flatMap((post): (Post | Series)[] => {
    if (!post.series) return [post];
    if (seen.has(post.series)) return [];
    seen.add(post.series);
    return [
      {
        name: post.series,
        date: post.date,
        parts: seriesParts(post.series, posts),
      },
    ];
  });
}

export function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
