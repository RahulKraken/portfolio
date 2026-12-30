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
import * as clusterFigures from "@/components/blog/ClusterFigures";
import * as ebpfFigures from "@/components/blog/EbpfFigures";
import * as hearingFigures from "@/components/blog/HearingFigures";
import * as inferenceFigures from "@/components/blog/InferenceFigures";
import * as kernelFigures from "@/components/blog/KernelFigures";
import * as musicFigures from "@/components/blog/MusicFigures";
import { Photo } from "@/components/blog/Photo";
import { FoldedNote, SideNote } from "@/components/blog/SideNote";
import type { Post } from "./blog";
import { postLayout, type Heading } from "./post-layout";

/** Drawings that can stand under a title. A post names one with `picture:`. */
const pictures: Record<string, React.ComponentType> = {
  KernelMemory: kernelFigures.KernelMemory,
};

/** Turns a post's text into page content. Formulas become MathML, so they need no extra styles or fonts. */
export async function renderPost({ body, format, picture, slug }: Post) {
  if (picture && !pictures[picture]) throw new Error(`${slug}: no drawing is called ${picture}`);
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
        ...bikeFigures,
        ...clusterFigures,
        ...ebpfFigures,
        ...hearingFigures,
        ...inferenceFigures,
        ...kernelFigures,
        ...musicFigures,
        img: Photo,
        "side-note": SideNote,
        "folded-note": FoldedNote,
      },
    }),
    headings,
    picture: picture ? createElement(pictures[picture]) : null,
  };
}
