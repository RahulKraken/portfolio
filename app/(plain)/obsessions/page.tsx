import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Obsessions",
  description: "Obsessions.",
};

const obsessions = [
  "Track riding",
  "Guitar",
  "Lifting",
  "Building things",
  "Coffee",
  "Reading",
];

export default function ObsessionsPage() {
  return (
    <>
      <h1>Obsessions</h1>
      <ul className="plain-list">
        {obsessions.map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>
    </>
  );
}
