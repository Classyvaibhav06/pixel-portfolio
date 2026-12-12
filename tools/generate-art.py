#!/usr/bin/env python3
"""Generate all pixel art assets for the portfolio (run from anywhere)."""

import math
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets"
OUT.mkdir(parents=True, exist_ok=True)

W, H = 720, 200
STEP = 8


def rect(x, y, w, h, fill, extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"{extra}/>'


def profile(controls, step=STEP):
    pts = []
    for x in range(0, W + 1, step):
        for i in range(len(controls) - 1):
            x1, y1 = controls[i]
            x2, y2 = controls[i + 1]
            if x1 <= x <= x2:
                t = (x - x1) / (x2 - x1) if x2 > x1 else 0
                pts.append((x, round((y1 + (y2 - y1) * t) / 4) * 4))
                break
        else:
            pts.append((x, controls[-1][1]))
    return pts


def terrain(controls):
    pts = profile(controls)
    d = f"M0 {H} L0 {pts[0][1]}"
    for prev, cur in zip(pts, pts[1:]):
        d += f" L{cur[0]} {prev[1]} L{cur[0]} {cur[1]}"
    d += f" L{W} {H} Z"
    return f'<path d="{d}" fill="COLOR" shape-rendering="crispEdges"/>'


def pixel_circle(cx, cy, r, unit, fill):
    out = []
    y = cy - r
    while y <= cy + r:
        half = math.sqrt(max(0, r * r - (y + unit / 2 - cy) ** 2))
        x0 = round((cx - half) / unit) * unit
        x1 = round((cx + half) / unit) * unit
        if x1 > x0:
            out.append(rect(x0, y, x1 - x0, unit, fill))
        y += unit
    return "".join(out)


def stars(count, seed, area=(8, 712, 8, 118)):
    rng = random.Random(seed)
    out = []
    palette = ["#dfe7ff", "#dfe7ff", "#dfe7ff", "#ffe9b0", "#b9cbff"]
    for _ in range(count):
        x = rng.randrange(area[0], area[1], 2)
        y = rng.randrange(area[2], area[3], 2)
        s = rng.choice([1, 2, 2, 2, 3])
        color = rng.choice(palette)
        op = round(rng.uniform(0.35, 0.95), 2)
        out.append(rect(x, y, s, s, color, f' opacity="{op}"'))
    # a handful of cross-shaped sparkles
    for _ in range(7):
        x = rng.randrange(40, 690, 4)
        y = rng.randrange(12, 100, 4)
        color = rng.choice(["#ffe9b0", "#dfe7ff"])
        out.append(f'<g fill="{color}" opacity="0.9">{rect(x - 4, y, 3, 2, color)}{rect(x + 3, y, 3, 2, color)}{rect(x, y - 4, 2, 3, color)}{rect(x, y + 3, 2, 3, color)}{rect(x, y, 2, 2, color)}</g>')
    return "".join(out)


def pine(x, base, height, fill, shade):
    unit = 4
    tiers = height // unit
    out = []
    for i in range(tiers):
        w = (i + 1) * unit
        y = base - (tiers - i) * unit
        out.append(rect(x - w // 2, y, w, unit, fill))
    out.append(rect(x - 2, base - 6, 4, 6, shade))
    return "".join(out)


def castle(pal):
    stone, shade, edge, lit, roof, flag = (
        pal["stone"], pal["shade"], pal["edge"], pal["lit"], pal["roof"], pal["flag"]
    )
    o = []
    # silhouette shadow
    o.append(rect(86, 148, 112, 8, pal["shadow"]))
    # main wall
    o.append(rect(96, 120, 92, 32, stone))
    o.append(rect(96, 146, 92, 6, shade))
    # wall crenellations
    for i in range(5):
        o.append(rect(96 + i * 20, 114, 12, 6, stone))
    # left tower
    o.append(rect(88, 94, 28, 58, stone))
    o.append(rect(88, 138, 28, 14, shade))
    for i in range(3):
        o.append(rect(88 + i * 10, 90, 6, 4, stone))
    # right tower
    o.append(rect(168, 86, 28, 66, stone))
    o.append(rect(168, 134, 28, 18, shade))
    for i in range(3):
        o.append(rect(168 + i * 10, 82, 6, 4, stone))
    # central keep
    o.append(rect(128, 106, 30, 46, stone))
    o.append(rect(128, 140, 30, 12, shade))
    for i in range(3):
        o.append(rect(128 + i * 10, 102, 6, 4, stone))
    # gate
    o.append(rect(137, 130, 12, 22, pal["gate"]))
    o.append(rect(139, 126, 8, 4, pal["gate"]))
    # lit windows
    for (x, y) in [(97, 104), (97, 118), (177, 96), (177, 110), (141, 112)]:
        o.append(rect(x, y, 5, 7, lit))
        o.append(f'<rect x="{x-2}" y="{y-2}" width="9" height="11" fill="{lit}" opacity="0.16"/>')
    # flags
    o.append(rect(179, 54, 2, 30, edge))
    o.append(rect(181, 56, 14, 4, flag))
    o.append(rect(181, 60, 10, 4, flag))
    o.append(rect(181, 64, 6, 4, flag))
    o.append(rect(101, 68, 2, 24, edge))
    o.append(rect(103, 70, 11, 4, flag))
    o.append(rect(103, 74, 7, 4, flag))
    # outline accents
    o.append(rect(88, 94, 2, 58, edge))
    o.append(rect(168, 86, 2, 66, edge))
    return "".join(o)


def traveler(x, ground, pal):
    o = []
    o.append(rect(x - 2, ground - 2, 26, 3, pal["shadow"]))
    # legs
    o.append(rect(x + 2, ground - 20, 4, 18, pal["body"]))
    o.append(rect(x + 12, ground - 18, 4, 16, pal["body"]))
    # cloak / body
    o.append(rect(x - 2, ground - 38, 20, 20, pal["cloak"]))
    o.append(rect(x - 2, ground - 24, 20, 4, pal["cloak2"]))
    # head
    o.append(rect(x + 2, ground - 48, 12, 11, pal["skin"]))
    o.append(rect(x + 2, ground - 48, 12, 4, pal["hair"]))
    # scarf
    o.append(rect(x + 1, ground - 39, 14, 3, pal["flag"]))
    # sword
    o.append(rect(x + 20, ground - 48, 2, 36, pal["steel"]))
    o.append(rect(x + 16, ground - 34, 10, 2, pal["steel"]))
    return "".join(o)


def clouds():
    o = []
    unit = 4

    def cloud(x, y, scale, color, shade):
        # classic blocky pixel cloud
        rows = [(3, 4), (1, 8), (0, 11), (0, 13), (1, 11), (3, 7)]
        for i, (off, wide) in enumerate(rows):
            o.append(rect(x + off * unit * scale, y + i * unit * scale, wide * unit * scale, unit * scale, color))
        o.append(rect(x + unit * scale, y + 5 * unit * scale, 10 * unit * scale, unit * scale, shade))
        o.append(rect(x + 3 * unit * scale, y + 2 * unit * scale, 2 * unit * scale, unit * scale, shade))

    cloud(60, 30, 1, "#ffffff", "#dceef8")
    cloud(250, 18, 1, "#ffffff", "#dceef8")
    cloud(430, 40, 2, "#ffffff", "#dceef8")
    cloud(670, 26, 1, "#ffffff", "#dceef8")
    return "".join(o)


def make_banner(mode):
    night = mode == "night"
    if night:
        pal = dict(
            stone="#1c2942", shade="#151f34", edge="#2b3d61", lit="#f4b442",
            roof="#eb5a35", flag="#eb5a35", gate="#070d18", shadow="#060a12",
            body="#0a1220", cloak="#eb5a35", cloak2="#b8432a", skin="#e7b48c",
            hair="#2a211a", steel="#c8d3e6",
        )
        far, mid, near = "#22334f", "#152340", "#0a1424"
        tree, tree_shade = "#0b1626", "#050c17"
        sky_stops = [
            (0, "#060a14"), (0.45, "#0d1730"), (0.78, "#1a2a4a"), (1, "#2a4268"),
        ]
    else:
        pal = dict(
            stone="#e9dab9", shade="#d6c29b", edge="#b7a27b", lit="#f4b442",
            roof="#c2482a", flag="#c2482a", gate="#7a6444", shadow="#5d8a5f",
            body="#33402f", cloak="#c2482a", cloak2="#a33a22", skin="#e7b48c",
            hair="#33281e", steel="#e8edf4",
        )
        far, mid, near = "#a9c7ad", "#87b28b", "#67976d"
        tree, tree_shade = "#3f6f45", "#2c5233"
        sky_stops = [
            (0, "#a9d6ee"), (0.5, "#cfe9f2"), (0.8, "#f6e6c2"), (1, "#f9eccd"),
        ]

    stops = "".join(
        f'<stop offset="{offset * 100}%" stop-color="{color}"/>'
        for offset, color in sky_stops
    )

    svg = []
    svg.append(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
        f'width="{W}" height="{H}" shape-rendering="crispEdges" role="img" aria-label="Pixel art landscape">'
    )
    svg.append(
        f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">{stops}</linearGradient>'
        '<filter id="glow" x="-80%" y="-80%" width="260%" height="260%">'
        '<feGaussianBlur stdDeviation="6"/></filter>'
        '<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="{"#3d5a85" if night else "#f6e6c2"}" stop-opacity="0"/>'
        f'<stop offset="1" stop-color="{"#3d5a85" if night else "#f6e6c2"}" stop-opacity="0.5"/>'
        "</linearGradient></defs>"
    )
    svg.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')

    if night:
        svg.append(stars(150, 11))
        svg.append(f'<circle cx="578" cy="46" r="40" fill="#f4e3a1" opacity="0.13" filter="url(#glow)"/>')
        svg.append(pixel_circle(578, 46, 19, 3, "#f6e7b4"))
        # craters
        for (cx, cy, s) in [(570, 36, 6), (586, 45, 8), (568, 53, 5), (590, 57, 4)]:
            svg.append(rect(cx, cy, s, s, "#e3d094"))
    else:
        svg.append(f'<circle cx="600" cy="44" r="42" fill="#ffce5c" opacity="0.28" filter="url(#glow)"/>')
        svg.append(pixel_circle(600, 44, 19, 3, "#ffd166"))
        svg.append(rect(598, 20, 4, 6, "#ffd166"))
        svg.append(rect(598, 62, 4, 6, "#ffd166"))
        svg.append(rect(576, 42, 6, 4, "#ffd166"))
        svg.append(rect(618, 42, 6, 4, "#ffd166"))
        svg.append(clouds())

    # distant ranges
    far_controls = [
        (0, 118), (60, 76), (120, 112), (190, 84), (270, 122),
        (340, 78), (410, 116), (480, 90), (550, 120), (620, 82), (690, 112), (720, 104),
    ]
    mid_controls = [
        (0, 136), (70, 104), (150, 138), (235, 108), (315, 142),
        (385, 112), (455, 140), (525, 114), (600, 142), (665, 118), (720, 138),
    ]
    near_controls = [
        (0, 180), (60, 180), (80, 168), (90, 152), (200, 152), (228, 168),
        (300, 176), (360, 180), (430, 172), (470, 180), (560, 184), (720, 186),
    ]
    svg.append(terrain(far_controls).replace("COLOR", far))
    svg.append(f'<rect y="120" width="{W}" height="80" fill="url(#haze)"/>')
    svg.append(terrain(mid_controls).replace("COLOR", mid))
    svg.append(terrain(near_controls).replace("COLOR", near))

    if night:
        for (x, base, h) in [(250, 176, 24), (282, 178, 20), (516, 184, 28),
                             (552, 184, 22), (636, 186, 26), (672, 187, 18)]:
            svg.append(pine(x, base, h, tree, tree_shade))
    else:
        for (x, base, h) in [(250, 176, 24), (282, 178, 20), (516, 184, 28),
                             (552, 184, 22), (636, 186, 26), (672, 187, 18)]:
            svg.append(pine(x, base, h, tree, tree_shade))

    svg.append(castle(pal))
    svg.append(traveler(330, 180, pal))

    if not night:
        # birds
        for (bx, by) in [(340, 64), (368, 54), (394, 68)]:
            svg.append(rect(bx, by, 5, 2, "#4a5568"))
            svg.append(rect(bx + 5, by + 2, 4, 2, "#4a5568"))
            svg.append(rect(bx + 9, by, 5, 2, "#4a5568"))

    svg.append("</svg>")
    return "".join(svg)


def make_favicon():
    o = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" shape-rendering="crispEdges">',
        '<rect width="32" height="32" rx="7" fill="#0b0c0f"/>',
    ]
    accent = "#eb5a35"
    # pixel almond eye
    rows = [(10, 12, 8), (11, 9, 14), (12, 7, 18), (13, 5, 22), (14, 4, 24)]
    for y, x0, w in rows:
        o.append(rect(x0, y, w, 4, accent))
    for y in range(18, 22):
        o.append(rect(4, y, 24, 4, accent))
    rows2 = [(22, 5, 22), (23, 7, 18), (24, 9, 14), (25, 12, 8)]
    for y, x0, w in rows2:
        o.append(rect(x0, y, w, 4, accent))
    # pupil
    o.append(rect(12, 12, 8, 8, "#0b0c0f"))
    o.append(rect(13, 13, 3, 3, "#f4efe6"))
    o.append("</svg>")
    return "".join(o)


def main():
    (OUT / "banner-night.svg").write_text(make_banner("night"))
    (OUT / "banner-day.svg").write_text(make_banner("day"))
    (OUT / "favicon.svg").write_text(make_favicon())

    import xml.etree.ElementTree as ET

    for f in ["banner-night.svg", "banner-day.svg", "favicon.svg"]:
        ET.parse(OUT / f)
    print(f"Generated {len(list(OUT.glob('*.svg')))} SVG files in {OUT}")


if __name__ == "__main__":
    main()
