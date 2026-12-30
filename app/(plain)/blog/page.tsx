import type { Metadata } from "next";

export const metadata: Metadata = { title: "Blog", description: "Blog." };

export default function BlogPage() {
  return (
    <>
      <h1>Blog</h1>
      <p className="plain-lead">Nothing here yet.</p>
    </>
  );
}
