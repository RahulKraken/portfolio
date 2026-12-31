# Decisions

## 2026-12-31 — One typeface on the plain pages

**Decision:** Newsreader for everything: the header, page titles, dates, tags, captions, contents. Libre Franklin is gone. Code keeps the reader's own monospace.

**Options considered:** keeping the sans for small words only, compared side by side.

**Chosen and why:** Rahul on the header: "what are these ugly fonts up top?" With the header in Newsreader, the sans looked out of place everywhere else too.

**How to reverse:** revert the commit.

## 2026-12-31 — Drawings like physics figures, still, and curved ways between pages

**Decision:** The drawings in the eBPF, map-reduce and bike posts are redrawn in one abstract language: points, thin lines, curves, arrows, plots. No people and no recognizable objects. All stand still except three that explain something happening in time (`TwoWays`, `BarsLocked`, `WrongWayFirst`), which play once. Between pages, pictures and titles travel along a gentle arc, and their size changes on a clock of its own (`components/blog/Shared.tsx`).

**Options considered:** looping drawings; riders and bikes; boxes and arrows; straight movement.

**Chosen and why:** Rahul’s words: "think more like physics diagrams", "don't make real world recognizable objects", "you don't have to put motion in every picture", and "animation looks unnatural because things are flowing in straight line everywhere".

**How to reverse:** revert the commit.

## 2026-12-31 — Speeding up from rest, slowing into place, never past it

**Decision:** `lib/motion.ts` holds the one curve and three weights the whole site moves with. It writes the variables for the stylesheet, gives the drawings their `ease`, and has a `Follower` for what can be turned around on the way: folds, the dot in the contents, the big picture on List 100. A follower keeps its speed when its target changes. This replaces `app/motion.css`.

Every post has one opening picture. It stands small on the front page and in the list, and grows into its place in the post with the title; a drawing remembers where it was, so both sizes are at the same moment. A post without a picture has an empty place, never a made-up one.

A pointer over the portrait drags its lines like ink on water: `components/plain/ink.ts`, a small fluid in WebGL. It reads `public/ripple-ink.mp4`, the same clip with each point’s distance to the nearest edge of ink, so lines stay sharp when they are pulled.

**Options considered:** springs that overshoot a little; a mesh or a lens that bends the clip near the pointer; an animation library.

**Chosen and why:** Rahul asked for more real physics, then said he doesn’t want overshooting but acceleration and deceleration. He asked for the blog pictures in the list too, and for a portrait that answers the mouse without looking mathematical.

## 2026-12-30 — The front page plays the ripple portrait

**Decision:** the portrait is the clip from the link preview, `public/og/ripple-portrait-v1.mp4`, made for a white page as `public/ripple-portrait.mp4`: the same frames and timing, enlarged, near-black, with lines that thin out and fade away from the face. Under the text stand the three newest posts that have a picture, each with a piece of it.

**Options considered:** newsprint dots; rings spreading from the ear, drawn in the browser, which bent near the pointer.

**Chosen and why:** Rahul found the dots blurry and the rings’ movement weird, and asked for softer edges and the animation he already had. What drew that clip isn’t in this repo, so the new one is made from its frames.

## 2026-12-30 — One way of moving

**Decision:** every page change, fold, picture and drawing moves with one curve and three lengths (now in `lib/motion.ts`). A `template.tsx` per level wraps pages in `PageFade`; `PageMotion` gives the browser’s Back and Forward the same movement and returns to the line you left. Drawings are painted straight into their svg by `components/blog/paint.ts`, not by React: sixty React updates a second cut page transitions short. Each drawing has to ease in and out of its loop, with nothing visible that jumps between two frames.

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
