import { Source_Serif_4 } from "next/font/google";

/** Titles and running text on the blog. Everything small keeps the site's own sans. */
const serif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  variable: "--font-blog-serif",
});

export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className={serif.variable}>{children}</div>;
}
