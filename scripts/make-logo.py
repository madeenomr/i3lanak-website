"""Draw the Mateo Ruiz wordmark and mark as SVG (text converted to outlines).

Run: python3 scripts/make-logo.py
Writes client/public/brand/logo.svg, logo-white.svg, mark.svg and favicon PNGs.
Edit NAME / INITIAL / colors below when re-branding, or simply replace the SVG files.
"""
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
FONT = ROOT / "server/assets/fonts/Unbounded-Bold.ttf"
OUT = ROOT / "client/public/brand"

NAME = "Mateo Ruiz"
INITIAL = "M"
COBALT = "#2046D8"
NAVY = "#0E1A4A"
MUSTARD = "#FFC23A"
TOMATO = "#FF4F3A"
TRACKING = -40  # font units, matches the tight headline spacing

font = TTFont(FONT)
glyph_set = font.getGlyphSet()
cmap = font.getBestCmap()
upm = font["head"].unitsPerEm
hmtx = font["hmtx"]


def text_path(text: str, size: float, x0: float = 0, baseline: float = 0):
    scale = size / upm
    pen = SVGPathPen(glyph_set)
    bounds = BoundsPen(glyph_set)
    x = 0
    for ch in text:
        gname = cmap.get(ord(ch))
        if gname is None:
            continue
        adv = hmtx[gname][0]
        if ch != " ":
            t = (scale, 0, 0, -scale, x0 + x * scale, baseline)
            glyph_set[gname].draw(TransformPen(pen, t))
            glyph_set[gname].draw(TransformPen(bounds, t))
        x += adv + TRACKING
    return pen.getCommands(), bounds.bounds


def wordmark(color: str, name: str):
    d, (xmin, ymin, xmax, ymax) = text_path(NAME, 100, 0, 100)
    pad = 4
    w = xmax - xmin + pad * 2
    h = ymax - ymin + pad * 2
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{xmin - pad:.1f} {ymin - pad:.1f} {w:.1f} {h:.1f}" '
        f'width="{w:.0f}" height="{h:.0f}" role="img" aria-label="{NAME}">'
        f'<path fill="{color}" d="{d}"/></svg>\n'
    )
    (OUT / name).write_text(svg)


def mark():
    d, (xmin, ymin, xmax, ymax) = text_path(INITIAL, 21, 0, 0)
    gw, gh = xmax - xmin, ymax - ymin
    # centre the initial on the front card (card centre = 34, 34)
    tx = 34 - (xmin + gw / 2)
    ty = 35.5 - (ymin + gh / 2)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="{NAME} mark">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2D5BF0"/><stop offset="1" stop-color="{COBALT}"/></linearGradient>
<linearGradient id="mu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD76B"/><stop offset="1" stop-color="{MUSTARD}"/></linearGradient>
</defs>
<rect width="64" height="64" rx="15" fill="url(#bg)"/>
<g transform="rotate(-11 30 33)"><rect x="12" y="15" width="34" height="36" rx="5" fill="#CE8A18"/><rect x="12" y="13" width="34" height="36" rx="5" fill="url(#mu)"/></g>
<g transform="rotate(5 34 34)"><rect x="17" y="18.5" width="34" height="35" rx="5" fill="#E2C7A6"/><rect x="17" y="16" width="34" height="35" rx="5" fill="#FFFFFF"/>
<g transform="translate({tx:.2f} {ty:.2f})"><path fill="{NAVY}" d="{d}"/></g>
<circle cx="45" cy="22" r="2.6" fill="{TOMATO}"/></g>
</svg>
'''
    (OUT / "mark.svg").write_text(svg)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    wordmark(NAVY, "logo.svg")
    wordmark("#FFFFFF", "logo-white.svg")
    mark()
    print("written", sorted(p.name for p in OUT.iterdir()))
