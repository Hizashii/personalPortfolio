# Ink & Paper review

## Measured result

Production preview, localhost port 4322, Lighthouse default simulated mobile throttling, system Chrome, December 6 2026: Performance 100, Accessibility 100, Best Practices 100, SEO 100. LCP 754 ms, CLS 0. See lighthouse-mobile-final.json. These are local results, not deployed-site measurements.

Axe: zero WCAG A/AA violations over home, three case studies, 404, and styleguide at 390, 768, and 1440 widths in light and dark. See report.json. Keyboard menu Escape and sample replay verified.

- Replaced the accumulated legacy styles with one isolated visual layer and exact light/dark tokens.
- Initial QA against an old dev process showed empty content collections. Switched QA to the production build on port 4322.
- Axe found contrast reports on decorative seal text in dark mode. Converted the decorative glyphs to inline SVG.
- Missing project screenshots stay explicit text visuals, not fabricated interfaces.
- Production hostname is not supplied: canonical and sitemap host must be configured before publishing.
- TODO(content): SPECTRE evidence, supported policy boundaries, screenshot, outcome, next steps; Applyer confirmed stack, contribution, production verification and outcome; Freight desk stack, workflow, approved screenshots, client naming permission, outcome and next steps; Kiwi, DockProof, QWaiter and tax helper demo/repository links.
