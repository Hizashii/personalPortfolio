# Ink & Paper

The style guide for Lachezar Dimchov's portfolio: one site that has to work for three readers at once — a recruiter on a phone, a client choosing a developer or consultant, and an engineer checking the code. Two colours, one typeface family, a lot of space, and motion that feels like ink moving on paper.

**The idea in one line:** *sumi ink on washi paper, with sunlight moving across it.* "Hizashi" (日差し) means sunlight falling through a window. That is the only "Japanese" idea the site needs: calm paper, black ink, a red seal as a signature, and a soft patch of light that drifts across the hero.

---

## 1. Why this direction (what the research says)

The direction comes from what the design community actually rewards, not taste:

- **Awwwards scores sites on Design 40%, Usability 30%, Creativity 20%, Content 10%**, and gives a separate Developer Award for semantics/SEO, animations, accessibility, performance (WPO), responsive design and markup. A portfolio for an engineer should be judged on both lists, so performance and accessibility are design requirements here, not afterthoughts.
- **The most-copied portfolios use two colours.** Dennis Snellenberg's portfolio (Awwwards SOTD, a judge 2019–23) is so widely imitated that Awwwards made a "Copy Dennis" collection; its palette is two colours, #1C1D20 and #FFD600. Awwwards' Site of the Year 2025 (Lando Norris, by OFF+BRAND) is also listed as a two-colour palette (#D2FF00 + #111112). The lesson is *few colours, used with total commitment*, not those specific colours (both are bright accents, which this brief rules out).
- **The most-forked developer portfolio on GitHub** (Brittany Chiang's v4, ~7.5k stars, thousands of forks) wins on the opposite axis: dark, minimal, name + title + one-line intro above the fold, every project lists its stack. Its navy/teal palette is now a cliché precisely because everyone forked it — avoid that look.
- **Bruno Simon's 3D portfolio** (Awwwards Site of the Month, Jan 2026) shows the ceiling for playful — and why this site will not do 3D: it is the exception that only works because the whole site *is* the 3D toy.
- **Recruiters scan, they don't read.** The often-cited figure is a 7.4-second first screen (TheLadders eye-tracking, for résumés), and writers on portfolio review describe a 30–90-second skim. The first screen must answer: who is this, what does he build, where is the proof, how do I reach him.
- **Ma (間) is not "whitespace".** In Japanese design the interval is active — it gives the next element its weight. That is how the Japanese influence shows here: in rhythm and restraint, not in torii gates or cherry blossoms.

## 2. Principles

1. **Two colours, committed.** Paper and ink do 99% of the work. Red appears like a seal on a document: once per screen, small, deliberate.
2. **Type is the hero.** Big, bold, tightly set display type carries the personality. Images support it; they never compete with it.
3. **Proof before polish.** Every project shows the problem, what he built, the stack and a real outcome. Pretty with no substance loses.
4. **Motion with a job.** Every animation either reveals content, gives feedback, or shows craft. Nothing loops forever except the slow light and the marquee.
5. **Fast is part of the look.** The first screen paints in under a second on a mid-range phone. If an effect costs that, it goes.

## 3. Colour

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `paper` | #ECEAE4 | #121110 | Main colour 1 — ground |
| `ink` | #16140F | #ECEAE4 | Main colour 2 — text and fills |
| `paper-raised` | #F5F4F0 | #1C1A17 | Image mats, frames, inputs |
| `ink-muted` | #5E5A52 | #A39E94 | Secondary text |
| `hairline` | #CDC9BF | #2E2C27 | 1px rules |
| `seal` | #8E1B1B | #D2493F | 1% accent: seal, focus, cursor dot |
| `band` / `on-band` | ink / paper | paper / ink | The inverted section |

**Proportions: 90 / 9 / 1.** About 90% of any screen is paper, 9% ink, 1% seal. One full-bleed ink band (the experiments section) flips the ratio once per page, which gives the scroll a rhythm.

**Rules**
- Never pure white or pure black. Pure #FFF next to stock photos looks like a template; the warm grey paper makes everything feel printed.
- `seal` is never a background, never a headline colour and never body text. If you are reaching for it a second time on one screen, use ink instead.
- No gradients, except the hero's light patch (a soft radial of `paper-raised` at low opacity).
- No shadows. Depth comes from the paper/raised step and hairlines.
- Dark mode is the same page at night: ink becomes the ground, paper the text, the seal brightens to #D2493F to keep 3:1.

## 4. Typography

**Archivo** (variable, Google Fonts / Fontsource) for everything readable. It has a **width axis (62–125)** as well as weight, which is what makes the type feel alive: headlines can stretch on hover or squeeze as you scroll without loading a second font. **IBM Plex Mono** only for tech-stack lines and code. **Shippori Mincho** only for the few kanji, subset to those glyphs.

| Style | Desktop | Mobile | Setting |
| --- | --- | --- | --- |
| `display-hero` | 184px | 64px | 800, width 112, line-height .86, tracking −0.04em |
| `display-1` | 88px | 44px | 750, width 100, line-height .94 |
| `display-2` | 44px | 30px | 700, line-height 1.04 |
| `lead` | 22px | 19px | 400, line-height 1.4 |
| `body` | 17px | 16px | 400, line-height 1.6, max 66 characters |
| `small` | 14px | 14px | 450 |
| `meta` (mono) | 13px | 13px | 400, sentence case — never tracked capitals |
| `kanji-label` | 13px | 13px | Shippori Mincho 600, vertical |

Use `clamp()` between the two columns, e.g. `font-size: clamp(64px, 13.5vw, 184px)` for the hero.

**Rules**
- Headlines in ink only — no coloured word in the headline.
- `text-wrap: balance` on every display line; `text-wrap: pretty` on paragraphs.
- Load with `font-display: swap`, preload only the Archivo variable file, and subset Shippori Mincho to the exact kanji used (a few KB).

## 5. Layout and ma

- 12-column grid, content max 1320px, gutters `space-5` (40px) desktop, `space-3` (16px) mobile.
- Section padding is `space-8` (168px) on desktop, `space-7` (104px) on mobile. This is the ma. Do not shrink it to squeeze more in — cut content instead.
- Asymmetry: text blocks start at column 1 or column 5, never centred. Centred text is reserved for the final contact line.
- Hairline rows instead of cards: projects and experience are rows separated by 1px `hairline` rules, the way a printed index is laid out. No bordered tiles.
- On phones everything is one column, in this order: title, picture, text, action. Tap targets 44px minimum.

## 6. Motion

All motion uses one curve and three speeds:

- **Ease:** `cubic-bezier(.2, .7, .1, 1)` — fast start, long soft landing, like a brush stroke.
- **Speeds:** 180ms (hover, press), 600ms (reveals), 1200ms (page-level moves).

**The five signature moves**
1. **Line reveal** — headline lines slide up from behind a mask, staggered 80ms. Runs once, on load or on entering the viewport.
2. **Width breath** — display words stretch on the Archivo width axis (100 → 125) on hover, and the hero name compresses slightly as you scroll away. This is the "text that moves" — cheap, because it is just a font variation.
3. **Marquee** — one slow line of services (Full-stack · Consulting · Systems · Security) crossing the screen, pausing on hover. The only perpetual motion besides the light.
4. **Hizashi light** — a soft, blurred patch of lighter paper drifting across the hero over ~18 seconds, like sunlight through a window. Pure CSS, transform-only.
5. **Rotating frames** — project images cycle in a stack: the top frame slides away and the next tilts into place (±2°), every 3.5 s, paused when off-screen.

**Rules**
- Animate only `transform`, `opacity` and `font-variation-settings`. Never width, top or box-shadow.
- Every motion is switched off under `prefers-reduced-motion: reduce` — content must already be visible without it.
- Pause carousels and the light with an IntersectionObserver when off-screen.
- No scroll-jacking, no smooth-scroll library on mobile.

## 7. Japanese hints (and where they stop)

**Use, sparingly**
- **The seal (印).** A small square red stamp with 日差 (hizashi) as the site's mark — favicon, nav, signature at the end of the page. The one place `seal` lives.
- **Vertical section labels.** A 13px vertical kanji next to each section heading: 作品 (works), 実験 (experiments), 経歴 (experience), 連絡 (contact). Muted, decorative, `aria-hidden`.
- **Ma.** Generous, intentional gaps between sections (see Layout).
- **Ink behaviour.** Reveals and hovers feel like ink: quick start, soft finish; a slight ink-bleed underline on links.

**Never**
- Torii gates, kunai, katanas, cherry blossoms, waves (Hokusai), koi, rising sun, red circles, brush-stroke fonts.
- 3D models, WebGL scenes or video backgrounds on the homepage.
- Kanji in body text or headlines, or kanji the site owner can't explain in an interview.

## 8. Imagery

Free sources: **Unsplash** (Unsplash License: free for commercial use, no attribution required) and **Pexels** (Pexels License: same, but no implied endorsement by people pictured). Credit the photographer in a small caption anyway — it's good practice and looks considerate.

**One treatment for all photos — the duotone.** Every stock photo is converted to ink-and-paper duotone (greyscale, then mapped to `ink` shadows and `paper` highlights). This is what stops free stock photos from looking like free stock photos: they become one consistent, printed-looking set. Do it once at build time (sharp) rather than with CSS filters, so it costs nothing at runtime.

- **Art direction keywords:** architecture, concrete, shadows on walls, window light, paper texture, Copenhagen rooftops, empty desks, cables and server rooms, hands on keyboards (no faces).
- **Project images** are real screenshots of the work, placed on a `paper-raised` mat with 24–40px padding — never floating, never with device mockups or drop shadows.
- **Aspect ratios:** 4:5 for portrait tiles, 3:2 for project frames, 16:9 only for video.
- **Formats:** AVIF with WebP fallback via Astro `<Image>` / `<Picture>`, explicit width and height, `loading="lazy"` for everything below the first screen, one `fetchpriority="high"` image at most.

## 9. Components

- **Nav:** seal + name left, three links right (Work, Experiments, Contact), a "Available from Jan 2027" status line in `ink-muted`. On mobile: seal + one menu button that opens a full-screen ink sheet with huge links.
- **Hero:** name in `display-hero`, one sentence of positioning, two actions (View work / Get in touch), the rotating frame stack, the light patch.
- **Project row:** large title, one-line problem, role, stack (mono), outcome, and a frame stack. Three rows only. Each links to a case study: Problem → Approach → Outcome, with a 4-line summary at the top for the recruiter.
- **Experiment tile:** on the ink band; a square live demo or loop, title, one line. Six at most.
- **Button:** pill (`radius-pill`), ink fill with paper text; secondary is a hairline outline. Hover: the label slides up and is replaced by a copy of itself.
- **Link:** ink, with an underline that draws from the left in 180ms; seal-coloured only on focus.
- **Focus ring:** 2px `seal` outline, 3px offset. Always visible on keyboard focus.

## 10. Voice

Plain, specific, first person. Short sentences. Say what was built and what changed because of it.

- Yes: "I rebuilt a logistics consultancy's Excel freight calculations as a web platform."
- No: "Passionate full-stack wizard crafting pixel-perfect digital experiences."
- Numbers only when they are real. No invented testimonials, no skill bars, no "years of experience" counters.

## 11. Performance budget

- First screen painted under 1s, LCP under 2.5s on a mid-range phone over 4G; Lighthouse 95+ on all four scores.
- Under 100 KB of JavaScript on the homepage (Astro islands only where needed), under 120 KB of fonts.
- No layout shift: every image and frame has dimensions.

## 12. Don'ts

Navy + teal (the Brittany Chiang fork look), purple gradients, glassmorphism, neon on black, emoji icons, skill percentage bars, cards with coloured left borders, centred everything, "01/02/03" section numbers, tracked capital eyebrows, Inter on a white page, a hero that says "Hi, I'm".
