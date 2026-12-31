import { readFileSync } from "node:fs";
import path from "node:path";

export type Item = {
  done: boolean;
  title: string;
  picture?: { src: string; alt: string };
  link?: { href: string; text: string };
};

function read(file: string): Item[] {
  const text = readFileSync(path.join(process.cwd(), "content", file), "utf8");
  return [...text.matchAll(/^- \[( |x|X)\] (.+)$/gm)].map(([, mark, line]) => {
    const picture = /!\[([^\]]*)\]\(([^)\s]+)\)/.exec(line);
    const rest = picture ? line.replace(picture[0], "") : line;
    const link = /\[([^\]]+)\]\(([^)\s]+)\)/.exec(rest);
    return {
      done: mark !== " ",
      title: (link ? rest.replace(link[0], "") : rest).trim(),
      picture: picture ? { alt: picture[1], src: picture[2] } : undefined,
      link: link ? { text: link[1], href: link[2] } : undefined,
    };
  });
}

/**
 * The list lives in `content/list-100.md`, one item to a line:
 * `- [ ] Not done yet`, `- [x] Done ![what it shows](/list-100/photo.jpg)`, or
 * `- [x] Done [where to see it](https://…)`.
 */
export const list100 = () => read("list-100.md");

/** Filler rows that show what a done item looks like. Previews only. */
export const list100Filler = () =>
  process.env.VERCEL_ENV === "production" ? [] : read("_list-100-filler.md");
