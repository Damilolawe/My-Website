# Awe Concepts preview design and imagery rules

These rules apply to existing and future website concepts under `preview/`.

1. **Never use a competitor's photographs, logos, promotional images, website screenshots, or social media photos as another business's imagery.** This includes other restaurants that serve similar food. Photographs must not misleadingly portray a different business as the prospect.
2. Prefer verified imagery supplied by or belonging to the target business and retain its established color palette and logo proportions. If authentic imagery cannot be sourced and used appropriately, substitute **high-resolution, relevant, commercially usable, watermark-free stock photography** (such as free-licensed Unsplash or Pexels photos), not a competitor's images. Check the actual license, image subject, quality, source URL, and suitability before use.
3. For pre-opening businesses and stock examples, retain a discreet, site-wide independent design-concept notice. Do not imply that representative photos depict the business, its dishes or completed interiors. Do not overlay each image with stock-photo captions; avoid unverified menu claims.
4. Replace visible placeholders or clip-art stand-ins with editorial photography when a suitable relevant image is available. Do not use text-over-face cropping; verify object positioning and responsive image layout.
5. Every homepage motion/ticker banner must loop continuously without pauses, jank, blanks, or a seam at **desktop and mobile widths**. Duplicate equal-width motion units; test at 1440px, 1024px, 768px and 390px widths.
6. Check logo kerning, symbol spacing, line wrapping, navigation and buttons at desktop and mobile breakpoints. Respect native brand colors and preserve the existing **Designed by Awe Concepts** footer credit and production/main-site separation.
7. Validate all photo URLs, anchor links, imagery licensing, animation, HTML structure and site-specific test suites before shipping. Ensure GitHub preview deployment succeeds and verify the live rendering. Never claim visual verification if it was not performed.

## Design workflow — how to build, not just what to avoid

The failure mode to prevent is "AI slop": when no art direction is locked down, every page converges on the same safe defaults, so recoloring one skeleton across clients produces sites that look basic and interchangeable. Follow this process for every concept under `preview/`.

8. **Design before code (image-first).** Do NOT hand-write a layout from scratch. First establish a *distinct* art direction for THIS client — generate or obtain a design-reference mockup (via the `image-to-code` skill, Figma MCP, or Canva), analyse it, and only then implement code that matches it. Load the `design-taste-frontend` skill and let it *deal* a different palette/hero/layout/signature-moment per site; consult the `awe-design-reference` library for patterns and adapt them — never reuse one structure across clients. One strong visual decision per screen; vary section rhythm to fit the content, not a fixed template.

9. **Anchor to a specific reference, not an adjective**, and get the direction approved before full build. "Like a broadcast channel UI / an editorial zine / a gallery monograph" beats "modern" or "premium." Each client site must be visibly its own thing.

10. **Ban the generic tells** (the build also rejects some of these): no decorative eyebrow/kicker label stacked above every heading; no arrows or emoji/dingbat glyphs in button or link text — name the action in words and draw any icon as SVG/CSS; no row of three identical cards as the default section; keep to the client's palette with one dominant accent; prefer 1px borders over soft drop shadows; make the type scale dramatic (hero far larger than body) and use a real display face, never a lone default sans; change section backgrounds only on a genuine content shift. Real imagery is the strongest anti-slop signal — placeholders and generic stock are the biggest tell.

11. **Review every build like a designer, in a real browser.** After implementing: self-audit against the generic-pattern list above and the Web Interface / Vercel guidelines, then run Playwright/headless Chrome at 1440 / 1024 / 768 / 390 to check overflow, clipping, dead space, broken links/images, motion, interaction states and accessibility. Fix and re-test. Interactive concepts (switchers, tabs, players) must be verified by actually driving them, not just screenshotting the default state.
