# Alex Rivera — measured portfolio

A single-page portfolio built as a Studio proof sheet: cool paper, an ink dot grid, Hedvig Letters Serif over Geist, crop marks, one cadmium-orange signal, and the pixel windmill loop presented as a measured plate. It has dark and light modes, a seeded contribution graph, and a command palette. No frameworks, no build step — just HTML, CSS, and vanilla JS.

The editorial system follows Hallmark's Studio theme, with a Manifesto shape and a Banner hero. The content, links, ids and script hooks are the original portfolio's.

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
│   ├── tokens.css          # palette, type, spacing, motion tokens (light + dark)
│   ├── base.css            # reset, prose defaults, focus and clip rules
│   ├── styles.css          # Hallmark stamp + page system, components, responsive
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

- **A proof, not a picture.** The windmill loop sits on a crop-marked plate with a real orange dimension line above it. The readout follows the displayed size as the window changes; the caption names the source size. A pause/play control in the caption stops the loop, and reduced-motion visitors get the still poster.
- **Pixel art, kept.** The supplied windmill scene loops as a 15 fps MP4 (~540 KB) with a WebP poster. Dark mode uses the same true-colour loop. The avatar is a small masthead stamp: it blinks and says hello when clicked, but no longer follows the pointer.
- **Dark / light theme.** Follows the system by default, persists to `localStorage`, and toggles with the button or the `D` key. The new theme opens from the toggle as a soft-edged circle; browsers without view transitions get a colour crossfade. The palette is re-derived for dark mode rather than inverted.
- **Command palette.** `⌘K` / `Ctrl+K` searches sections and links, with arrow-key navigation. `Esc` closes it.
- **Contribution heatmap.** Generated from a seeded PRNG, with month labels, a totals count, and a current streak. It is a chart, not a live GitHub API call.
- **Live local time** for Bengaluru (edit the `Intl` time zone in `main.js`).
- **Scroll niceties.** A reading-progress bar, scroll-spy navigation, reveal-on-scroll on list rows, and count-up figures.
- **Reduced-motion aware**, keyboard accessible, with visible focus styles and a skip link.
- **Responsive** down to small phones; the availability signal and the plate caption stay in the phone fold.

## Make it yours

| What | Where |
| --- | --- |
| Name, bio, handle, location | `index.html` masthead, hero and facts |
| Social URLs | footer "Elsewhere" column and palette links |
| Email + copy button | contact section (`data-copy`) and `copyEmail()` in `main.js` |
| Stats | `.record` (`data-count`, `data-suffix`) |
| Experience | `#experience` `.entries` |
| Projects | `#projects` `.work-list` |
| Writing | `#writing` `.post-list` |
| Heatmap seed / totals | `mulberry32(20260214)` in `main.js`; `CELL` and `GAP` set the square size |
| Time zone | `timeZone: "Asia/Kolkata"` in `main.js` |
| Theme colors & fonts | `:root` and `html[data-theme="dark"]` in `assets/tokens.css` |
| Plate dimensions | `syncPlateSize()` in `main.js` and the `[data-plate-size]` readout |

Demo links use `data-demo` and show a toast instead of navigating. Replace them with real URLs when you're ready.

### Regenerate the pixel art

```bash
python3 tools/generate-art.py
```

The script is plain Python (no dependencies) and rewrites the three alternate SVGs in `assets/` (day/night banners and favicon). Change colors or the scene inside `make_banner()`. The current hero uses `banner-windmill.webp` and its MP4; to go back to the generated scenes, replace the hero `<video>` with an `<img>` and re-add the day/night CSS toggle. The avatar is inline in `index.html` — edit the `<svg class="avatar-art">` there.

## Deploy

Because it's static, you can drop the folder on any host:

- **GitHub Pages** — push the repo, enable Pages for the branch root.
- **Netlify / Vercel** — import the repo, no build command, publish directory `portfolio` (or the repo root if it only contains this site).
- **Any static server** — copy `index.html` and `assets/`.

If you deploy to a subpath (e.g. `username.github.io/portfolio/`), the relative asset paths already work.

### Social preview

`assets/og-image.png` is a 1200×630 card built from `tools/og.html` in the same Studio system: paper ground, Hedvig Letters Serif, and the windmill on a crop-marked plate. Edit `tools/og.html` (served from the project root so the banner path resolves) and screenshot it at 1200×630 to update it. Most platforms — including X/Twitter and LinkedIn — require the `og:image` and `twitter:image` tags to use an **absolute URL**, so swap them for `https://yourdomain.com/assets/og-image.png` once you know your domain.

## Notes

- Fonts come from Google Fonts: **Hedvig Letters Serif** (display), **Geist** (body and labels). System fallbacks are defined, so the site still works offline.
- The hero windmill art was supplied by the site owner (originally from `armandev.space/hero-wind/`). Confirm you have the rights to reuse it before publishing, or swap in your own image at `assets/banner-windmill.webp` (a wide ~3:1 crop works best) plus an MP4 loop. The animation starts from the `<video>` autoplay attributes and is paused by JS when motion is reduced; the poster still displays with no JS or with reduced motion.
- The heatmap is illustrative, not fetched from the GitHub API. Swap in real data from `https://api.github.com/users/<you>/contributions` via a tiny serverless function if you want it live.
