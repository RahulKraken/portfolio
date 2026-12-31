import { Newsreader } from "next/font/google";
import Link from "next/link";
import { PlainNav } from "./PlainNav";
import "./plain.css";

/** The one typeface. The optical size axis gives titles finer strokes and small words sturdier ones. */
const serif = Newsreader({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-plain-serif",
});

/** Name, two links, and the page. Laid out like a researcher's homepage. */
export function PlainShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={`plain ${serif.variable}`}>
      <header>
        <Link className="plain-name" href="/">
          Rahul
        </Link>
        <PlainNav />
      </header>
      <main>{children}</main>
    </div>
  );
}
