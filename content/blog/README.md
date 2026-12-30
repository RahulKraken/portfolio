# Adding a post

One post is one text file in this folder. The file name is its address: `hello.mdx` opens at `/blog/hello`.

```
---
title: The title
date: 2027-01-31
category: music, physics
series: Name of the series
part: 1
draft: true
---

The post.
```

- `title`, `date` and `category` are required. A post can be in more than one category.
- `series` and `part` go together. Leave both out for a single post.
- `draft: true` shows the post in previews only, never on the live site.
- `description` is optional: the line under the title, also shown in link previews.
- `image` is optional: a picture under the title, like `/blog/picture.png`. `imageAlt` describes it.
- The categories are a list at the top of `lib/blog.ts`. Add a line there to add one.

Inside a post:

- Straight quotes, `--` and `...` turn into proper ones.
- `## A section` appears in the contents list at the left.
- `[^1]` in a line, and `[^1]: The note.` at the end of the file, make a side note.
- Pictures go in `public/blog/`. `![what it shows](/blog/picture.png "The caption")` on its own line is numbered.
- Three backticks and a language name, like `c`, start a code block.
- `$a^2$` is a formula in a line. `$$` on the lines above and below puts it on its own.
- Use `.md` for text and pictures. Use `.mdx` to write a drawing straight into the post, inside `<Figure caption="…">`. In
  `.mdx`, `[a word](#part-name)` and a piece of a drawing with `id="part-name"` light each other up. In `.mdx`, write `\{` and `\<` for a bare `{` or `<`.

Files that start with `_` are never listed and never live. `content/_list-100-filler.md` and
`public/blog/filler.svg` are filler for List 100. Delete both before the site goes live.

The `.mdx` posts are drafts with moving drawings. Titles, headings and first lines are Rahul's words; `<Gap />` marks
where the rest of his go, and a post with a `<Gap />` in it can't be taken out of draft. Drawings are in
`components/blog/*Figures.tsx`, each built on `Moving`, which plays a drawing only while it is on screen and holds it still for readers who ask for less motion.
