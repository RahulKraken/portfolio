import type { Metadata } from "next";
import { Fragment } from "react";

export const metadata: Metadata = {
  title: "List 100",
  description: "100 as shorthand for meaningful repetition — not a leaderboard.",
};

/** Position in the run of 100, and the word that stands there instead of the number. */
const words: Record<number, string> = {
  1: "laps",
  13: "songs",
  28: "sessions",
  42: "boards",
  64: "projects",
  89: "reps",
  100: "100",
};

export default function List100Page() {
  return (
    <>
      <h1>List 100</h1>
      <p className="plain-lead">
        I use “100” as shorthand for meaningful repetition: 100 laps, 100
        projects. Expertise comes from doing the thing enough times that the
        instrument starts talking back. This is not a completed list of 100
        feats. It is the reminder.
      </p>
      <p className="plain-hundred" aria-hidden>
        {Array.from({ length: 100 }, (_, i) => i + 1).map((n) => (
          <Fragment key={n}>
            {words[n] ? <b>{words[n]}</b> : n}{" "}
          </Fragment>
        ))}
      </p>
      <p className="plain-lead">
        The actual 100 — what belongs on it, what doesn’t — is still mine to
        fill. Until then the grid stays mostly empty on purpose.
      </p>
    </>
  );
}
