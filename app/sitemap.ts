import type { MetadataRoute } from "next";
import { listedPosts } from "@/lib/blog";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/blog", "/list-100", "/obsessions", "/room"];
  const pages = paths.map((path, i) => {
    const entry: MetadataRoute.Sitemap[number] = {
      url: `${site.url}${path}`,
      lastModified: new Date("2026-12-30"),
      changeFrequency: "monthly",
      priority: i === 0 ? 1 : 0.6,
    };
    return entry;
  });
  const posts = listedPosts().map(({ slug, date }) => ({
    url: `${site.url}/blog/${slug}`,
    lastModified: new Date(date),
  }));
  return [...pages, ...posts];
}
