# Alex Rivera — pixel portfolio

A single-page portfolio in the spirit of [heyalok.com](https://heyalok.com): pixel-art banner, chunky type, dark/light themes, a GitHub-style contribution graph, and a command palette. No frameworks, no build step — just HTML, CSS, and vanilla JS.

> Everything is demo content. Search for `Alex Rivera`, `alexrivera`, and `hello@alexrivera.dev` in `index.html` to make it yours.

## Preview locally

```bash
cd portfolio
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## What's inside

```
portfolio/
├── index.html              # all markup + inline icon sprite
├── assets/
│   ├── styles.css          # theme tokens, layout, components, responsive
│   ├── main.js             # theme, palette, heatmap, counters, interactions
│   ├── banner-windmill.mp4  # animated hero loop (15 fps, ~540 KB)
│   ├── banner-windmill.webp # poster / reduced-motion still
│   ├── banner-day.svg      # generated day scene (unused alternative)
│   ├── banner-night.svg    # generated night scene (unused alternative)
│   ├── favicon.svg
│   ├── favicon.ico         # raster fallback for older browsers
│   ├── apple-touch-icon.png
│   └── og-image.png        # 1200×630 social preview card
└── tools/
    ├── generate-art.py     # regenerates the pixel art (stdlib only)
    └── og.html             # source for the social preview card
```

## Features

- **Pixel art, not stock photos.** The banner uses a supplied pixel windmill scene, looping as a 15 fps MP4 (~540 KB) with a 75 KB WebP poster; the sails turn and the wind moves. Dark mode gets a dusk color grade. With `prefers-reduced-motion` the loop stays on the still frame. The portrait is an inline pixel-art SVG in the hero: it blinks, glances around, follows your pointer with its eyes, breathes, and reacts to a click (hearts + "hi!"). The favicon is generated.
- **Dark / light theme.** Follows the system by default, persists to `localStorage`, toggles with the button or the `D` key. The switch blooms the new theme out from the toggle as a soft-edged circle, while the sun/moon icon rotates into place and a warm halo lands; browsers without view transitions get a smooth color crossfade instead.
- **Command palette.** `⌘K` / `Ctrl+K` searches sections and links, with arrow-key navigation. `Esc` closes it.
- **Contribution heatmap.** Generated from a seeded PRNG so it looks organic, with hover tooltips, month labels, a totals count, and a current streak.
- **Live local time** for Bengaluru (edit the `Intl` time zone in `main.js`).
- **Scroll niceties.** Reveal-on-scroll with staggering, count-up stats, a reading-progress bar, scroll-spy navigation, and fireflies drifting over the banner.
- **Reduced-motion aware**, keyboard accessible, with focus styles and a skip link.
- **Responsive** down to small phones.

## Make it yours

| What | Where |
| --- | --- |
| Name, bio, handle, location | `index.html` hero |
| Social URLs | hero socials, footer, palette links |
| Email + copy button | contact section (`data-copy`) and `copyEmail()` in `main.js` |
| Stats | `.stats` (`data-count`, `data-suffix`) |
| Experience | `#experience` timeline |
| Projects | `#projects` cards (`--pc` sets each accent color) |
| Writing | `#writing` posts |
| Heatmap seed / totals | `mulberry32(20260214)` in `main.js` |
| Time zone | `timeZone: "Asia/Kolkata"` in `main.js` |
| Theme colors & fonts | `:root` token blocks in `styles.css` |

Demo links use `data-demo` and show a toast instead of navigating. Replace them with real URLs when you're ready.

### Regenerate the pixel art

```bash
python3 tools/generate-art.py
```

The script is plain Python (no dependencies) and rewrites the three alternate SVGs in `assets/` (day/night banners and favicon). Change colors or the scene inside `make_banner()`. The current hero uses `banner-windmill.webp` instead; to go back to the generated scenes, replace the hero `<video>` with an `<img>` and re-add the day/night CSS toggle. The hero portrait is inline in `index.html` — edit the `<svg class="avatar-art">` there.

## Deploy

Because it's static, you can drop the folder on any host:

- **GitHub Pages** — push the repo, enable Pages for the branch root.
- **Netlify / Vercel** — import the repo, no build command, publish directory `portfolio` (or the repo root if it only contains this site).
- **Any static server** — copy `index.html` and `assets/`.

If you deploy to a subpath (e.g. `username.github.io/portfolio/`), the relative asset paths already work.

### Social preview

`assets/og-image.png` is a ready-made 1200×630 card built from `tools/og.html`. To tweak it, edit that file (served from the project root so the banner path resolves) and screenshot it at 1200×630. Most platforms — including X/Twitter and LinkedIn — require the `og:image` and `twitter:image` tags to use an **absolute URL**, so swap them for `https://yourdomain.com/assets/og-image.png` once you know your domain.

## Notes

- Fonts come from Google Fonts: **Pixelify Sans** (display), **Inter** (body), **JetBrains Mono** (labels). System fallbacks are defined, so the site still works offline.
- The hero windmill art was supplied by the site owner (originally from `armandev.space/hero-wind/`). Confirm you have the rights to reuse it before publishing, or swap in your own image at `assets/banner-windmill.webp` (a wide ~3:1 crop works best) plus an MP4 loop. The animation only starts via JS when motion is allowed, so the poster still displays with no JS or with reduced motion.
- The heatmap is illustrative, not fetched from the GitHub API. Swap in real data from `https://api.github.com/users/<you>/contributions` via a tiny serverless function if you want it live.
