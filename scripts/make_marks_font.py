"""docs/ui/marks.woff: our own warning triangle in blue (U+E0A1), the mark of the added parts in lists that can hold only text.
Colour font (COLR 0): any browser the viewer runs in draws it, drop-downs included. python scripts/make_marks_font.py"""
import math, os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

BLUE, WHITE = (0x2B / 255, 0x95 / 255, 1, 1), (1, 1, 1, 1)
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "docs", "ui", "marks.woff")


def rounded(pts, r):
    """A closed outline with its corners rounded (r along each side)."""
    pen, n = TTGlyphPen(None), len(pts)
    for i, p in enumerate(pts):
        a, b = pts[i - 1], pts[(i + 1) % n]
        at = lambda q: tuple(round(p[k] + (q[k] - p[k]) * r / math.dist(p, q)) for k in (0, 1))
        (pen.lineTo if i else pen.moveTo)(at(a))
        pen.qCurveTo(p, at(b))
    pen.closePath()
    return pen


def glyph(*shapes):
    pen = TTGlyphPen(None)
    for pts, r in shapes:
        rounded(pts, r).glyph().draw(pen, None)
    return pen.glyph()


tri = ([(70, -120), (620, 880), (1170, -120)], 130)
bang = [([(545, 560), (695, 560), (665, 190), (575, 190)], 30), ([(550, 120), (690, 120), (690, -20), (550, -20)], 45)]
glyphs = {".notdef": TTGlyphPen(None).glyph(), "mark": glyph(tri, *[(p[::-1], r) for p, r in bang]), "tri": glyph(tri), "bang": glyph(*bang)}
fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(list(glyphs))
fb.setupCharacterMap({0xE0A1: "mark"})
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({g: (1240, getattr(v, "xMin", 0)) for g, v in fb.font["glyf"].glyphs.items()})   # left edge as drawn
fb.setupHorizontalHeader(ascent=900, descent=-200)
fb.setupNameTable({"familyName": "CR Marks", "styleName": "Regular"})
fb.setupOS2(sTypoAscender=900, sTypoDescender=-200, usWinAscent=900, usWinDescent=200)
fb.setupPost()
fb.setupCOLR({"mark": [("tri", 0), ("bang", 1)]})
fb.setupCPAL([[BLUE, WHITE]])
fb.font.flavor = "woff"
fb.save(OUT)
print(OUT, os.path.getsize(OUT), "bytes")
