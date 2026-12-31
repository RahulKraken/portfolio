export const site = {
  name: "Rahul Kumar",
  /** Tab title and link previews. The visual mark is still the helmet in components/Mark.tsx. */
  title: "Rahul Kumar",
  email: "r.rahul4511@gmail.com",
  github: "https://github.com/RahulKraken",
  linkedin: "https://linkedin.com/in/rahulkraken",
  x: "https://x.com/RahulKraken",
  instagram: "https://www.instagram.com/rahulkraken/",
  url: "https://rahulkraken.com",
  description:
    "I’m a founding engineer building security for AI agents, from kernel-level sensors to ML models.",
} as const;

/** Always-visible studio links. Order is the reading order in the corner. */
export const socials = [
  { id: "github", label: "GitHub", href: site.github },
  { id: "linkedin", label: "LinkedIn", href: site.linkedin },
  { id: "x", label: "X", href: site.x },
  { id: "instagram", label: "Instagram", href: site.instagram },
] as const;

export type SocialId = (typeof socials)[number]["id"];
