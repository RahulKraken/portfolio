import type { Metadata } from "next";
import { list100, list100Filler } from "@/lib/list-100";

export const metadata: Metadata = { title: "List 100", description: "List 100." };

export default function List100Page() {
  const items = list100();
  const done = items.filter((item) => item.done).length;
  return (
    <>
      <h1>List 100</h1>
      <p className="plain-count">{done} of 100 done</p>
      <ol className="plain-checklist">
        {[...items, ...list100Filler()].map(({ title, done, picture, link }) => (
          <li key={title}>
            <svg viewBox="0 0 20 20" role="img" aria-label={done ? "Done" : "Not done"}>
              <rect x="1" y="1" width="18" height="18" rx="3" />
              {done && <path d="M5 10.5 8.8 14 15 6.5" pathLength="1" />}
            </svg>
            <span>
              {title}
              {link && <a href={link.href}>{link.text}</a>}
            </span>
            {picture && (
              <a href={picture.src}>
                {/* eslint-disable-next-line @next/next/no-img-element -- size isn't known from the text file */}
                <img src={picture.src} alt={picture.alt} loading="lazy" />
              </a>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
