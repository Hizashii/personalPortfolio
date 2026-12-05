# Remaining gaps against the Ink & Paper brief

## Follow-up corrections (supersede the implementation list below)

Implemented: original-color portrait with no overlay; exact responsive hero scale; hero Picture; image-schema validation; Applyer gallery; JS-prepared reveal states; outgoing frame movement; explicit menu Tab wrapping; tools activated on intersection; SVG preview/export share one renderer; connected fallback; Twitter metadata; legacy styling cleanup.

Verified in qa/interactions.json: portrait filter:none and zero overlays, menu focus containment, copy SVG, copy email, readable case study with JavaScript disabled.

Remaining content blockers are unchanged. Styleguide is noindex, but not development-only. Full production SEO validation needs PUBLIC_SITE_URL. Local performance scores do not establish production performance.

The earlier completion report overstated coverage. Passing Lighthouse and axe does not mean every design and interaction requirement is complete.

## Implementation gaps

- Hero typography overrides the exact requested desktop size. Restore the specified scale without collisions.
- Hero frame stack uses text placeholders for two projects; screenshot evidence is missing. The existing Applyer hero image still bypasses Picture.
- Reveal initialization adds its class when visible but does not prepare an off-screen start state. Review the intended once-only behavior and navigation lifecycle.
- Rotation changes stacking order immediately rather than moving the outgoing frame visibly to the back.
- Mobile menu uses native dialog focus containment; full Tab/Shift+Tab cycling still needs explicit verification.
- Type and seal tools initialize on page load rather than when visible. Seal preview and exported SVG do not yet share one renderer.
- Four experiment visuals are title placeholders, not actual artifacts or working demos.
- Project cover and frames schemas use strings rather than Astro image schema validation. Case-study frame galleries are not rendered.
- Styleguide does not show all tokens or both themes side by side and remains a public route.
- Duotone script exists but the portrait uses CSS grayscale rather than the specified two-color output.
- Hero sunlight and portrait sunlight need dark-theme visual review; white bands can wash out dark backgrounds.
- Font fallback size-adjust is declared but not connected to the body fallback stack.
- Full performance trace for long tasks, 200% zoom, no-JavaScript review, clipboard failure, and touch interaction coverage remain incomplete.
- SEO needs production hostname, absolute canonical/social URLs, per-route Twitter image tags, and final validators.
- Legacy unused styles and temporary scripts still need cleanup.
- Phase commits grouped already-written work; builds and design audits were not completed independently after every phase as requested.

## Content needed

- SPECTRE: publishable screenshots, supported-policy boundaries, test evidence, outcome, next steps.
- Applyer: confirmed stack, exact contribution, production verification, outcome.
- Freight desk: stack, workflow, approved screenshots, client naming permission, outcome, next steps.
- Kiwi, DockProof, QWaiter, Tax helper: actual visuals, demo/repository links.
- Production domain. Existing email, LinkedIn and CV are available.

## Portrait correction

Replaced src/assets/projects/portrait.png with public/Untitled.png. Astro generates the responsive AVIF/WebP versions. The smiling portrait is no longer the imported About asset.
