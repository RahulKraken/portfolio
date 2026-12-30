import { Libre_Franklin, Newsreader } from "next/font/google";
import Link from "next/link";
import { PlainNav } from "./PlainNav";
import "./plain.css";

/** Everything you read. The optical size axis gives titles finer strokes than running text. */
const serif = Newsreader({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-plain-serif",
});

/** Everything around it: names, dates, links, captions. */
const sans = Libre_Franklin({
  subsets: ["latin", "latin-ext"],
  variable: "--font-plain-sans",
});

/** Name, three links, and the page. Laid out like a researcher's homepage. */
export function PlainShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={`plain ${serif.variable} ${sans.variable}`}>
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
