import Link from "next/link";
import { PlainNav } from "./PlainNav";
import "./plain.css";

/** Name, three links, and the page. Laid out like a researcher's homepage. */
export function PlainShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="plain">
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
