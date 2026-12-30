# Adding a post

One post is one text file in this folder. The file name is its address: `hello.mdx` opens at `/blog/hello`.

```
---
title: The title
date: 2027-01-31
tags: music, physics
draft: true
---

The post.
```

- `title`, `date` and `tags` are required. A tag is any word; two words get a hyphen, like `rabbit-holes`.
- `draft: true` shows the post in previews only, never on the live site.
- `description` is optional: the line under the title, also shown in link previews.
- `image` is optional: a picture under the title, like `/blog/picture.png`. `imageAlt` describes it.
- `picture` is a drawing under the title instead, by its name in `lib/pictures.ts`. Give it a size of 760 by 300,
  because it also stands small in the list and on the front page. Without either, the first photo in the text is used.

The blog is one flat list. Each post stands on its own; a tag only narrows the list.

Inside a post:

- Straight quotes, `--` and `...` turn into proper ones.
- `## A section` appears in the contents list at the left.
- `[^1]` in a line, and `[^1]: The note.` at the end of the file, make a side note.
- Pictures go in `public/blog/`. `![what it shows](/blog/picture.png "The caption")` on its own line is numbered.
- Three backticks and a language name, like `c`, start a code block. `text` is for output. `{4-5}` after the name marks
  lines 4 and 5, and `{4-5 refused}` marks them in red.
- `$a^2$` is a formula in a line. `$$` on the lines above and below puts it on its own.
- Use `.md` for text and pictures. Use `.mdx` to write a drawing straight into the post, inside `<Figure caption="…">`. In
  `.mdx`, `[a word](#part-name)` and a piece of a drawing with `id="part-name"` light each other up. In `.mdx`, write `\{` and `\<` for a bare `{` or `<`.

Files that start with `_` are never listed and never live. `content/_list-100-filler.md` and
`public/blog/filler.svg` are filler for List 100. Delete both before the site goes live.

Drawings are in `components/blog/*Figures.tsx`, each built on `Moving`, which plays a drawing only while it is on screen
and holds it still for readers who ask for less motion. `KernelFigures.tsx` is the one to copy from: it has a second
layout for phones. The page is ink and grey. Colour is only for pictures and code, only on the thing to follow, and one
thing keeps its colour through a whole post. The bike, cluster, inference, hearing and music drawings wait there for
their posts.

Things move with `ease` and `between` from `draw.tsx`: from rest, up to speed, slowly to a stop, never past their place.
