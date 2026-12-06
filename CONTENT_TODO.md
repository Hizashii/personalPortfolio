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

## New pages (December 2026) — read the copy
- **About** — all text is in `src/data/about.ts`: intro, the "Where I learned it" carousel, the typed [Languages] block, the Japanese details carousel, the terminal and the FAQ. Every line comes from facts already on the site or your CV, but the wording is mine: change anything that doesn't sound like you. The FAQ is the most worth reviewing (add freelance or availability answers only if you want them public).
- **Lab** (`src/pages/lab.astro`) — the 3 case studies and 6 experiments sit on the 9 star points of a go board. Posters for Tax helper, Variable type toy and Hanko maker are generated graphics, not screenshots; the Tax helper one shows example numbers and is labelled as such.
- **Extra** (`src/pages/extra.astro`) — "now" block, five entries and a colophon. Add real notes or articles here when you write them.
- **Contact form** — opens the visitor's email app with the message filled in (`mailto:`). There is no backend. If you want messages delivered without an email app, plug in a form service later.
- **/styleguide** — still the old design (pill buttons, mentions dark mode). Update it or delete the page.
- **`public/Ink & Paper — portfolio style guide/`** — this folder is published as-is at that URL. Move it out of `public/` if it's only for you.

## Still needed
- `PUBLIC_SITE_URL` for canonical URLs and the sitemap.
- Case-study results for SPECTRE, Applyer and Freight desk (`results` / `outcome` fields; anything starting with `TODO` stays hidden).

## How media is made
- Videos live in `public/media/` as H.264 MP4 (muted, `-preset veryfast -crf 28 -movflags +faststart`, under 1 MB each) with a `*-poster.webp` and a square `*-panel.webp` used inside the temari.
- Globe land dots: `node scripts/build-globe.mjs` regenerates `public/data/globe-dots.json`.
