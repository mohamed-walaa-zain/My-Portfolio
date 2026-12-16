"""Turn the hero names into pen strokes: glyph outline + the centre line a pen would follow.

Requires: pip install fonttools uharfbuzz numpy scikit-image pillow
Writes src/signature-en.json and src/signature-ar.json.
"""
import json
import math
from pathlib import Path

import numpy as np
import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, label
from skimage.measure import approximate_polygon
from skimage.morphology import skeletonize

ROOT = Path(__file__).resolve().parent.parent
PX = 360  # raster pixels per em while tracing


def shape(font_path, text, rtl):
    blob = hb.Blob.from_file_path(str(font_path))
    font = hb.Font(hb.Face(blob))
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    buf.direction = 'rtl' if rtl else 'ltr'
    hb.shape(font, buf)
    return buf.glyph_infos, buf.glyph_positions


class Flat:
    """Minimal pen that flattens curves into polygons for rasterising."""
    def __init__(self): self.polys = []
    def moveTo(self, p): self.polys.append([p])
    def lineTo(self, p): self.polys[-1].append(p)
    def qCurveTo(self, *pts):
        from fontTools.pens.basePen import decomposeQuadraticSegment
        for c, e in decomposeQuadraticSegment(pts):
            s = self.polys[-1][-1]
            for i in range(1, 9):
                t = i / 8
                self.polys[-1].append(tuple((1-t)**2*a + 2*t*(1-t)*b + t*t*d for a, b, d in zip(s, c, e)))
    def curveTo(self, a, b, e):
        s = self.polys[-1][-1]
        for i in range(1, 13):
            t = i / 12
            self.polys[-1].append(tuple((1-t)**3*p + 3*t*(1-t)**2*q + 3*t*t*(1-t)*r + t**3*u for p, q, r, u in zip(s, a, b, e)))
    def closePath(self): pass
    def endPath(self): pass


def neighbours(p, pixels):
    y, x = p
    return [(y+j, x+i) for j in (-1, 0, 1) for i in (-1, 0, 1) if (i or j) and (y+j, x+i) in pixels]


def walk(pixels, rtl, radius):
    """Visit every skeleton pixel of one shape like a pen: go straight at crossings."""
    left = set(pixels)
    ends = [p for p in pixels if len(neighbours(p, pixels)) == 1] or list(pixels)
    start = (max if rtl else min)(ends, key=lambda p: p[1])
    strokes, path = [], [start]
    left.discard(start)
    while True:
        here = path[-1]
        options = neighbours(here, left)
        if options:
            back = path[max(0, len(path) - 14)]
            dy, dx = here[0] - back[0], here[1] - back[1]
            def score(p):
                # look a few pixels ahead so a crossing keeps its direction
                q, seen = p, {here, p}
                for _ in range(8):
                    nxt = [n for n in neighbours(q, left) if n not in seen]
                    if not nxt: break
                    q = max(nxt, key=lambda n: (n[0]-here[0])*dy + (n[1]-here[1])*dx)
                    seen.add(q)
                vy, vx = q[0]-here[0], q[1]-here[1]
                return (vy*dy + vx*dx) / (math.hypot(vy, vx) or 1)
            nxt = max(options, key=score)
            path.append(nxt)
            left.discard(nxt)
            continue
        # a crossing already walked: hop over it if the line continues straight on
        back = path[max(0, len(path) - 14)]
        dy, dx = here[0] - back[0], here[1] - back[1]
        reach = [p for p in left if math.dist(p, here) < 9 and (p[0]-here[0])*dy + (p[1]-here[1])*dx > 0]
        if reach:
            nxt = min(reach, key=lambda p: math.dist(p, here))
            path.append(nxt)
            left.discard(nxt)
            continue
        strokes.append(path)
        # ignore spurs shorter than the pen is wide
        left = {p for p in left if len(neighbours(p, left)) or False}
        if not left: break
        nxt = min(left, key=lambda p: math.dist(p, here))
        path = [nxt]
        left.discard(nxt)
    keep = [s for s in strokes if len(s) > 1.2 * radius[s[len(s)//2]]]
    return keep or [max(strokes, key=len)]


class Outline:
    """Compact SVG path of the real glyph curves, in relative whole units."""
    def __init__(self): self.d, self.at = '', (0, 0)
    def put(self, letter, *pts):
        pts = [(round(x), round(y)) for x, y in pts]
        self.d += letter + ' '.join(f'{x - self.at[0]} {y - self.at[1]}' for x, y in pts).replace(' -', '-')
        self.at = pts[-1]
    def moveTo(self, p): self.put('m', p); self.start = self.at
    def lineTo(self, p): self.put('l', p)
    def curveTo(self, *pts): self.put('c', *pts)
    def qCurveTo(self, *pts):
        from fontTools.pens.basePen import decomposeQuadraticSegment
        for c, e in decomposeQuadraticSegment(pts): self.put('q', c, e)
    def closePath(self): self.d += 'z'; self.at = self.start
    def endPath(self): pass


def trace(font_file, lines, rtl, leading):
    path = ROOT / 'fonts' / font_file
    tt = TTFont(path)
    upem, glyphs, order = tt['head'].unitsPerEm, tt.getGlyphSet(), tt.getGlyphOrder()
    k = 1000 / upem
    laid, widths = [], []
    for row, text in enumerate(lines):
        infos, positions = shape(path, text, rtl)
        x, items = 0, []
        for info, pos in zip(infos, positions):
            items.append((order[info.codepoint], x + pos.x_offset, pos.y_offset))
            x += pos.x_advance
        laid.append(items)
        widths.append(x)
    flat, svg = Flat(), Outline()
    for row, items in enumerate(laid):
        shift = (max(widths) - widths[row]) if rtl else 0
        for name, gx, gy in items:
            m = (k, 0, 0, -k, (gx + shift) * k, row * leading - gy * k)
            simple = DecomposingRecordingPen(glyphs)
            glyphs[name].draw(simple)
            simple.replay(TransformPen(flat, m))
            simple.replay(TransformPen(svg, m))
    xs = [p[0] for poly in flat.polys for p in poly]
    ys = [p[1] for poly in flat.polys for p in poly]
    pad = 24
    x0, y0, x1, y1 = min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad
    s = PX / 1000
    size = (math.ceil((x1-x0)*s), math.ceil((y1-y0)*s))
    # non-zero winding: add each contour by its direction
    wind = np.zeros(size[::-1], int)
    for poly in flat.polys:
        area = sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(poly, poly[1:] + poly[:1]))
        img = Image.new('1', size)
        ImageDraw.Draw(img).polygon([((x-x0)*s, (y-y0)*s) for x, y in poly], fill=1)
        wind += np.array(img).astype(int) * (1 if area > 0 else -1)
    ink = wind != 0
    dist = distance_transform_edt(ink)
    blobs, n = label(ink, np.ones((3, 3)))
    skeleton = skeletonize(ink)
    parts = []
    for i in range(1, n + 1):
        pixels = {tuple(p) for p in np.argwhere(skeleton & (blobs == i))}
        if not pixels: continue
        where = np.argwhere(blobs == i)
        strokes = walk(pixels, rtl, dist)
        row = 0 if len(lines) == 1 else int(round(((where[:, 0].mean() / s + y0) + 180) / leading))
        edge = where[:, 1].max() if rtl else where[:, 1].min()
        parts.append(dict(row=row, edge=edge, size=len(where), strokes=strokes))
    biggest = max(p['size'] for p in parts)
    # letters in reading order; dots and hamza directly after the body they sit on
    bodies = sorted((p for p in parts if p['size'] > biggest * .1), key=lambda p: (p['row'], -p['edge'] if rtl else p['edge']))
    for mark in (p for p in parts if p['size'] <= biggest * .1):
        host = min((b for b in bodies if b['row'] == mark['row']), key=lambda b: min(abs(st[0][1] - mark['edge']) for st in b['strokes']))
        host['strokes'] = host['strokes'] + mark['strokes']
    out = []
    for body in bodies:
        strokes = []
        for st in body['strokes']:
            # a missed bowl is drawn with its own letter, not at the end of the word
            far = (min if rtl else max)(p[1] for p in st)
            spot = next((i for i, q in enumerate(strokes) if (min(p[1] for p in q) <= far if rtl else max(p[1] for p in q) >= far)), None)
            strokes.insert(len(strokes) if spot is None else spot + 1, st)
        for st in strokes:
            arr = np.array(st, float)
            width = max(dist[p] for p in st) * 2 / s * 1.35 + 10
            # a little smoothing, then drop redundant points
            if len(arr) > 12:
                pad_arr = np.pad(arr, ((4, 4), (0, 0)), mode='edge')
                arr = np.stack([np.convolve(pad_arr[:, c], np.ones(9) / 9, 'valid') for c in (0, 1)], 1)
            line = approximate_polygon(arr, .7)
            pts = [(round(x / s + x0), round(y / s + y0)) for y, x in line]
            if len(pts) == 1: pts.append((pts[0][0] + 1, pts[0][1]))
            out.append([round(width), 'M' + 'L'.join(f'{x} {y}' for x, y in pts)])
    return dict(box=[round(x0), round(y0), round(x1 - x0), round(y1 - y0)], ink=svg.d, pen=out)


for lang, args in {
    'en': ('Sacramento-Regular.ttf', ['Mohamed', 'Walaa Zain'], False, 830),
    'ar': ('ArefRuqaa-Regular.ttf', ['محمد ولاء زين'], True, 900),
}.items():
    data = trace(*args)
    target = ROOT / f'src/signature-{lang}.json'
    target.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(lang, data['box'], len(data['pen']), 'strokes', target.stat().st_size, 'bytes')
