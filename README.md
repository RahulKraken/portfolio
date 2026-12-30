# Rahul Kumar — personal site

A plain site: a short introduction, a blog, List 100, and obsessions.

The interactive 3D studio lives at `/room`: work, personal projects, motorcycles, guitar,
and coffee. An uncluttered opening leads into the desk, then into working laptop screens.
Original code-built models, daylight/night lighting, keyboard navigation, and a
readable phone layout.

Active branch: `codex/interactive-room`. Shared baseline: `develop`.
See [repository map](docs/repository.md) for preserved experiments and draft PRs,
and [design brief](docs/interactive-room.md) for the new direction.

Stack: **Next.js (App Router)** · TypeScript · CSS. No CMS, no forms, no environment variables.

## Local

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
If another project uses port 3000, run `npm run dev -- --port 3001`.

```bash
npm run build
npm start
npm run lint
```

Requires Node 20.9+.

## Deploy on Vercel

These are the existing deployment instructions; hosting settings were not independently
verified during repository cleanup. Work on the feature branch and review before merging
into `develop`. Feature pushes may create previews if the integration is enabled.

1. Import `RahulKraken/portfolio`.
2. Framework Preset: **Next.js**. Root Directory: empty. Output Directory: default. Production branch: **`develop`**.
3. No environment variables.
4. Attach `rahulkraken.com` under Project → Settings → Domains.

If a Git-authored preview fails on a Hobby private repo, Redeploy from the Vercel dashboard while logged in as the project owner.

## Copy and assets

The plain pages are in `app/(plain)/`, with their shell and styles in `components/plain/`.
The 3D studio is in `app/room/`. `components/room/RoomExperience.tsx` owns the
interface and content panels; `RoomScene.tsx` owns the client-loaded 3D scene;
`LaptopDesktop.tsx` provides the interactive computer screens;
`content.ts` contains the other destinations. Its styles live in `app/room/room.css`.
Shared UI is in `components/`; `components/home/` supports the retained legacy pages. Site details, projects, and engineering copy live
in `lib/`. Published images live in `public/photos/`, with current flipbook frames
under `public/photos/print/seq/`.

Originals live in `photos-raw/`, which is git-ignored and is not backed up by Git
pushes. Verify `public/cv.pdf` before linking it in the redesign. Blog posts are text files in
`content/blog/`; its README says how to add one. List 100 is `content/list-100.md`; `lib/list-100.ts` shows the three
kinds of line it can hold. `/blog` is empty until Rahul writes the first
post, and `/notes` and historical essay URLs redirect there.
