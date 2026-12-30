# Decisions

## 2026-12-30 — The portrait is rings, and the front page shows the newest posts

**Decision:** the portrait is drawn in the browser as rings that spread from the ear, thicker where the face is darker (`components/plain/Portrait.tsx`, `public/portrait.png`). They spread once, bend a little near the pointer, and a press sends a wave. `public/portrait.svg` is the same drawing for readers without scripts. Under the text stand the three newest posts that have a picture, each with a piece of it.

**Options considered:** the dots from before; tracing the old ripple drawing as it is; a photo.

**Chosen and why:** Rahul found the dots blurry and not artistic, and asked for more on the page. The only picture of him here is the ripple drawing in `app/opengraph-image.jpg`. Its line thickness holds the light and dark of his face, so the new drawing is made from that. A sharp photo would give more detail and can replace `portrait.png` in the same form.

## 2026-12-30 — One way of moving

**Decision:** every page change, fold, picture and drawing moves with the curve and three lengths in `app/motion.css`. A `template.tsx` per level wraps pages in `PageFade`; `PageMotion` gives the browser’s Back and Forward the same movement and returns to the line you left. Drawings are painted straight into their svg by `components/blog/paint.ts`, not by React: sixty React updates a second cut page transitions short. Each drawing has to ease in and out of its loop, with nothing visible that jumps between two frames.

**Options considered:** an animation library; the browser’s own scroll restoration, which can’t wait for the old page’s picture.

**Chosen and why:** Rahul asked that no click and no change goes without animation, and that it looks natural and not jittery. Measured in Chrome on his Mac: drawings at 120 frames a second with none late, page changes with at most one frame over 20 ms outside the 3D room.

## 2026-12-30 — Whole posts in one flat list

**Decision:** `/blog` is one flat list, newest first, with small grey tags. Series, numbered parts and category sections are gone, and so are the 18 posts that held only drawings and gaps; their drawings stay for later. A post joins the list when it reads from start to finish. The first is `kernel-runs-untrusted-code`, about eBPF, still `draft: true`. The page is ink and grey, links included; colour is only in pictures and code, on the thing to follow, and keeps its meaning through a post.

**Options considered:** an accent colour for each post or tag; coloured tags on the list.

**Chosen and why:** Rahul asked for standalone blogs with tags, written in full, with colour that makes sense and not “like a clown”, and pointed to the Thinking Machines blog, which keeps its colour inside its figures. The program, its bytecode, the kernel’s messages and every number in the eBPF post come from running it on Linux 6.18.

**How to reverse:** delete the post; earlier shells are in the branch’s history.

## 2026-12-30 — Every subject as a draft with moving drawings

**Decision:** The blog keeps three of the five 2025 posts. eBPF, map-reduce, Spark, Flink, inference, music and bikes are in the list as drafts. Titles, headings and first lines are Rahul’s own words, captions state checked facts, and `<Gap />` marks where he writes. The build fails if a post with a gap is taken out of draft.

**Options considered:** waiting for the words before drawing anything; naming the missing parts of each series for him.

**Chosen and why:** he asked for every subject he named that day to be added, and does not want text written for him.

**How to reverse:** delete the `.mdx` files with `draft: true`.

## 2026-12-30 — Five posts, moving drawings, and titles that travel

**Decision:** Rahul’s five 2025 Substack posts are in `content/blog/`, word for word. The Obsessions page is gone and `/obsessions` goes to the front page. A clicked title travels to its place on the next page, and rows slide when the category changes, with React’s `ViewTransition`. Drawings in a post can move: each is a small svg redrawn while it is on screen, with a pause button. One sample draft, `what-is-a-note`, shows six of them with gaps for Rahul’s words.

**Options considered:** an animation library; video files; css-only drawings.

**Chosen and why:** Rahul asked for a fuller blog with animation and for connected, colourless movement. Plain svg needs no new package and stays sharp at any size.

**How to reverse:** revert the commit.

## 2026-12-30 — Blog posts are text files with categories and series

**Decision:** A post is one Markdown or MDX file in `content/blog/`, in one or more categories and, optionally, a numbered series. `/blog` lists dated titles, with a series as one group. Category names become links once they have a post. Drafts show only in previews. A post is laid out in one serif column with its contents at the left, side notes at the right, and numbered captions; both margins fold into the column on small screens. Text and pictures only for now, tied together by small movements: a dot that slides down the contents, a line that reaches from a note number to its note, and words that light up their part of a drawing. All of it stops for readers who ask for less motion.

Every plain page is set in Newsreader (what you read) and Libre Franklin (names, dates, links, captions). List 100 is a checklist in `content/list-100.md`, with a picture or a link as proof.

**Options considered:** a CMS; Next.js’s MDX imports; reading the files with `@mdx-js/mdx` at build time. For type: Source Serif 4 with Source Sans 3 or Instrument Sans, and Literata with Public Sans.

**Chosen and why:** reading files keeps a post to one text file with a short header, and leaves the bundler alone. The categories are Rahul’s, and he pointed to the Thinking Machines blog for the layout; all posts are his own words.

**How to reverse:** revert the commit; no posts depend on it yet.

## 2026-12-30 — Plain front page, 3D room moves to /room

**Decision:** `/` is a plain page laid out like a researcher’s homepage: name, a short introduction, a portrait in newsprint dots, and a row of links. White background, black text, ordinary blue links. Beside it are `/blog` and `/list-100`. The 3D studio moves to `/room`, with one “Home” link added to its menu. `/notes` and old essay URLs redirect to `/blog`; `/track`, `/strength`, `/music`, `/building`, and `/engineering` redirect to `/room`.

**Options considered:** keeping the 3D room as the front page; plain black and white; a drawn story line; coloured headers; two quieter versions.

**Chosen and why:** Rahul picked the plain version in chat and pointed to researchers’ websites as the example. No posts are written ahead of him.

**How to reverse:** revert the PR.

## 2026-10-26 — Simplify studio controls and add social links

**Decision:** Remove the reset-camera, pan/rotate, and day/night *buttons* from the studio corner. Keep mute and the four-dot menu. Add always-visible GitHub, LinkedIn, and X links (URLs live in `lib/site.ts`). Bound the camera look-at so pan cannot send the room off-screen. Night mode stays reachable in-world by clicking the desk lamp (pointer cursor, skip-nav toggle); daylight is still the default. There is no corner sun/moon button.

**Options considered:**
- Keep all five round buttons as they were.
- Remove the three buttons but keep a reset so visitors can recover a lost view.
- Remove the three buttons and constrain the camera target to the room’s bounds; drop night mode entirely.
- Remove the three corner buttons, bound the camera, and keep lamp-click night (owner follow-up 2026-10-26).

**Chosen and why:** Remove three corner buttons, bound the camera, keep the lamp. Owner request 2026-10-26, then restore lamp-click night the same day.

**How to reverse:** revert the PR.

## 2026-10-25 — og:video ripple portrait

**Decision:** `og:video` is the ripple portrait (espresso `#3B2A20` on flat white `#E6D6C0`), shipped as `public/og/ripple-portrait-v1.mp4`. `og:image` / `twitter:image` are a matching still (frame 135 of the same clip).

**Options considered:** room drift, ink-line wordmark, orbit illustration, and palettes (black on cream, red, teal, cream on black, six softer inks).

**Chosen and why:** Rahul picked it in chat.

**How to reverse:** revert this PR, or swap the file and the metadata URL.
