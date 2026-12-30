import { evaluate } from "@mdx-js/mdx";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkSmartypants from "remark-smartypants";
import { Figure } from "@/components/blog/Figure";
import * as bikeFigures from "@/components/blog/BikeFigures";
import * as clusterFigures from "@/components/blog/ClusterFigures";
import * as ebpfFigures from "@/components/blog/EbpfFigures";
import { Gap } from "@/components/blog/Gap";
import * as hearingFigures from "@/components/blog/HearingFigures";
import * as inferenceFigures from "@/components/blog/InferenceFigures";
import * as musicFigures from "@/components/blog/MusicFigures";
import { SideNote } from "@/components/blog/SideNote";
import type { Post } from "./blog";
import { postLayout, type Heading } from "./post-layout";

/** Turns a post's text into page content. Formulas become MathML, so they need no extra styles or fonts. */
export async function renderPost({ body, format }: Post) {
  const headings: Heading[] = [];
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
        Gap,
        ...bikeFigures,
        ...clusterFigures,
        ...ebpfFigures,
        ...hearingFigures,
        ...inferenceFigures,
        ...musicFigures,
        "side-note": SideNote,
      },
    }),
    headings,
  };
}
