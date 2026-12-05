# The Nidhi Show — Concept Website

Cinematic, broadcast-grade concept site for **The Nidhi Show** by Nidhi Vasandani.
React + Vite + TypeScript, Tailwind CSS v4, Framer Motion, Lucide.

**Live:** https://abhi-vyakti.github.io/the-nidhi-show/

## Editing content
Every piece of copy, metric, episode (YouTube ID, chapters, takeaways), sponsor package,
social URL and image path lives in [`src/data/showData.ts`](src/data/showData.ts).
Search the file for `REPLACE` to find values to confirm before launch:
LinkedIn / Spotify / Apple Podcasts URLs, episode show notes & chapter timestamps,
sponsorship packages, and the form/newsletter endpoints (`src/components/Inquiry.tsx`,
`src/components/Footer.tsx`).

## Develop
```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
npm run preview  # serve dist/
```

> **Windows paths containing `#`** (e.g. `D:\#Career\...`): Vite/Rollup treats `#` as a URL
> fragment and the build fails. Run from a `#`-free path, or create a junction and build
> through it (`resolve.preserveSymlinks` is already enabled):
> ```powershell
> New-Item -ItemType Junction -Path C:\dev\nidhi-show -Target "D:\#Career\...\Nidhi Show (Claude)"
> cd C:\dev\nidhi-show; npm run build
> ```

## Deploy
`vite.config.ts` uses `base: './'`, so the same build works locally and under
`/the-nidhi-show/`. Pushing to `main` runs `.github/workflows/deploy.yml`, which builds
and publishes `dist/` to GitHub Pages (Settings → Pages → Source: **GitHub Actions**).

The workflow also runs `npm run kit:pdf`, which prints the one-page sponsor media kit
(`PrintableMediaKit`) with headless Chrome to `dist/The-Nidhi-Show-Sponsor-Media-Kit-2026.pdf`,
the file behind the "Download 1-Page PDF" buttons. It fails the deploy if the kit spills onto
a second page. To make it locally: `npm run build && npm run kit:pdf`.

---
Concept design & build by Abhijeet Barik.
