# Content to check or add

Nothing here is shown on the site until it is filled in.

## Check these first
- **Freight desk** — the hover video is an *illustration* (spreadsheet → shared tool), labelled as such on the card. Replace it with a real screen recording once the client approves, and confirm the client can be named.
- **Applyer** — the clip is cut from your own `applyer-how-it-works.mp4` (8–32 s, double speed). Swap it if you have a newer recording.
- **SPECTRE** — the clip is a real run of the app (Northstar Financial scenario → attack graph → remediation lab, where the first fix is flagged "Breaks legitimate access").
- **Tax helper** — no year, repo or screenshots yet. Add `year`, `link` and a poster/video in `src/data/showcase.ts`.
- **Places globe** — `src/data/showcase.ts` → `places`. Lived: Bulgaria, Denmark. Visited: Japan. Add every other country you've visited (ISO numeric codes, as in world-atlas).
- **Skill cards** — `src/data/showcase.ts` → `skills`. Add one fun !skill of your own.
- **Stack** — only list tools you can talk about for five minutes in an interview (Rust, Win32, Terraform, Ansible and Oracle Cloud are listed today).

## Still needed
- `PUBLIC_SITE_URL` for canonical URLs and the sitemap.
- Case-study results for SPECTRE, Applyer and Freight desk (`results` / `outcome` fields; anything starting with `TODO` stays hidden).

## How media is made
- Videos live in `public/media/` as H.264 MP4 (muted, `-preset veryfast -crf 28 -movflags +faststart`, under 1 MB each) with a `*-poster.webp` and a square `*-panel.webp` used inside the temari.
- Globe land dots: `node scripts/build-globe.mjs` regenerates `public/data/globe-dots.json`.
