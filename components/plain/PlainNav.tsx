"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/blog", label: "Blog" },
  { href: "/list-100", label: "List 100" },
  { href: "/obsessions", label: "Obsessions" },
];

export function PlainNav() {
  const path = usePathname();
  return (
    <nav aria-label="Pages">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={
            path === l.href
              ? "page"
              : path.startsWith(`${l.href}/`) || undefined
          }
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
