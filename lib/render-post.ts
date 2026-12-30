import { evaluate } from "@mdx-js/mdx";
import { createElement } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkSmartypants from "remark-smartypants";
import { Figure } from "@/components/blog/Figure";
import * as bikeFigures from "@/components/blog/BikeFigures";
import * as flinkFigures from "@/components/blog/FlinkFigures";
import * as kernelFigures from "@/components/blog/KernelFigures";
import * as mapReduceFigures from "@/components/blog/MapReduceFigures";
import * as modelFigures from "@/components/blog/ModelFigures";
import * as noteFigures from "@/components/blog/NoteFigures";
import * as sparkFigures from "@/components/blog/SparkFigures";
import { Photo } from "@/components/blog/Photo";
import { FoldedNote, SideNote } from "@/components/blog/SideNote";
import { More } from "@/components/blog/More";
import { CoverMotion } from "@/components/blog/Cover";
import { cover, type Post } from "./blog";
import { pictures } from "./pictures";
import { postLayout, type Heading } from "./post-layout";

/** Turns a post's text into page content. Formulas become MathML, so they need no extra styles or fonts. */
export async function renderPost(post: Post) {
  const { body, format, picture, slug } = post;
  if (picture && !pictures[picture]) throw new Error(`${slug}: no drawing is called ${picture}`);
  const headings: Heading[] = [];
  // Without a picture under its title, a post opens with the first photo in its text.
  const first = post.image || picture ? undefined : cover(post);
  const opensWith = (props: React.ComponentProps<"img">) => {
    const photo = createElement(Photo, props);
    if (!first || props.src !== first) return photo;
    return createElement(CoverMotion, { post, size: "big", children: photo });
  };
  const { default: Content } = await evaluate(body, {
    Fragment,
    jsx,
    jsxs,
    format,
    remarkPlugins: [remarkGfm, remarkMath, remarkSmartypants],
    rehypePlugins: [
      [rehypeKatex, { output: "mathml", throwOnError: true }],
      rehypeHighlight,
      [postLayout, { headings }],
    ],
  });
  return {
    content: Content({
      components: {
        Figure,
        More,
        ...bikeFigures,
        ...flinkFigures,
        ...kernelFigures,
        ...mapReduceFigures,
        ...modelFigures,
        ...noteFigures,
        ...sparkFigures,
        img: opensWith,
        "side-note": SideNote,
        "folded-note": FoldedNote,
      },
    }),
    headings,
    picture: picture ? createElement(pictures[picture]) : null,
  };
}
