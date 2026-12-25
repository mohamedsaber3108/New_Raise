"""Draws the name options from the brand font (aqum.woff) as plain SVG paths.
Run:  python3 brand/make_logos.py   -> brand/out/*.svg, brand/out/sheet.html, brand/out/brands.json
"""
import json, math, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
font = TTFont(os.path.join(HERE, "../frontend/src/assets/brand/aqum.woff"))
gs, cmap = font.getGlyphSet(), font.getBestCmap()
CAP = 1497  # cap height in font units, same as the existing wordmark

def glyph(ch, x, base, rot=0.0, scale=1.0):
    """Path of one letter with its left edge at x and baseline at y=base (y grows downward)."""
    name = cmap[ord(ch)]
    pen = SVGPathPen(gs, ntos=lambda v: ("%.0f" % v))
    # y flip, optional rotation around the letter centre
    adv = gs[name].width * scale
    cx, cy = adv / 2, -CAP * scale / 2
    c, s = math.cos(rot), math.sin(rot)
    def T(px, py):
        return px, py
    a, b, cc, d = scale, 0, 0, -scale
    if rot:
        # rotate (in svg space) about centre
        a, b, cc, d = scale * c, -scale * s * -1, scale * s * -1 * -1, -scale * c
    # build affine = translate(x,base) * rotate(about centre) * flip/scale
    m = [scale, 0, 0, -scale, 0, 0]
    if rot:
        # compose rotation in svg space
        R = [c, s, -s, c, 0, 0]
        def mul(A, B):
            return [A[0]*B[0]+A[2]*B[1], A[1]*B[0]+A[3]*B[1], A[0]*B[2]+A[2]*B[3], A[1]*B[2]+A[3]*B[3],
                    A[0]*B[4]+A[2]*B[5]+A[4], A[1]*B[4]+A[3]*B[5]+A[5]]
        toC = [1, 0, 0, 1, -cx, -cy]; back = [1, 0, 0, 1, cx, cy]
        m = mul(back, mul(R, mul(toC, m)))
    m[4] += x; m[5] += base
    gs[name].draw(TransformPen(pen, tuple(m)))
    return pen.getCommands(), gs[name].width * scale

def tri(x0, x1, base, up=True, h=CAP, tip=0.5):
    w = x1 - x0
    if up:
        return f"{x0:.0f},{base:.0f} {x1:.0f},{base:.0f} {x0 + w*0.4:.0f},{base - h:.0f}"
    return f"{x0:.0f},{base - h:.0f} {x1:.0f},{base - h:.0f} {x0 + w*0.5:.0f},{base:.0f}"

GAP = 150

# ---- A: RAISE DOWN  (the request: the name falls, the A is a sail turned over into a down arrow)
def concept_a():
    word = "RAISE DOWN"; x = 0; step = 62; paths_ink = []; paths_acc = []; polys = []
    i = 0
    for ch in word:
        if ch == " ":
            x += 420; continue
        base = CAP + step * i
        if ch == "A":
            adv = gs[cmap[ord("A")]].width
            polys.append(dict(points=tri(x, x + adv - 60, base, up=False, h=CAP), accent=True))
            x += adv + GAP; i += 1; continue
        rot = math.radians(14) if ch == "E" else 0
        d, adv = glyph(ch, x, base, rot=rot)
        (paths_acc if i >= 6 else paths_ink).append(d)
        x += adv + GAP; i += 1
    # big arrow after the last letter, pointing down
    base = CAP + step * i
    ax0, ax1 = x + 220, x + 220 + 720
    polys.append(dict(points=f"{ax0+240:.0f},{base-CAP+0:.0f} {ax0+480:.0f},{base-CAP:.0f} {ax0+480:.0f},{base-380:.0f} {ax1:.0f},{base-380:.0f} {ax0+360:.0f},{base:.0f} {ax0:.0f},{base-380:.0f} {ax0+240:.0f},{base-380:.0f}", accent=True))
    w = ax1 + 40; h = CAP + step * i
    return dict(w=round(w), h=round(h), d=" ".join(paths_ink), d2=" ".join(paths_acc), polys=polys)

# ---- B: DOWN.EG  ("I'm down", and you go *down* to Cairo along the Nile; the O holds a down arrow)
def concept_b():
    x = 0; ink = []; polys = []
    for ch in "DOWN":
        d, adv = glyph(ch, x, CAP)
        ink.append(d)
        if ch == "O":
            inset = adv * 0.30
            polys.append(dict(points=tri(x + inset, x + adv - inset, CAP * 0.80, up=False, h=CAP * 0.46), accent=True))
        x += adv + GAP
    return dict(w=round(x - GAP), h=CAP, d=" ".join(ink), d2="", polys=polys)

out = os.path.join(HERE, "out"); os.makedirs(out, exist_ok=True)
A, B = concept_a(), concept_b()

def svg(m, ink="#F2F4F1", acc="#F69443", bg=None, extra=""):
    body = f'<path d="{m["d"]}" fill="{ink}"/>'
    if m["d2"]: body += f'<path d="{m["d2"]}" fill="{acc}"/>'
    for p in m["polys"]: body += f'<polygon points="{p["points"]}" fill="{acc}"/>'
    bgr = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -200 {m["w"]+400+extra_w(extra)} {m["h"]+400}">{bgr}{body}{extra}</svg>'

def extra_w(e): return 0

open(os.path.join(out, "raise-down.svg"), "w").write(svg(A, ink="#0B0A09", acc="#CC4127"))
open(os.path.join(out, "down-eg.svg"), "w").write(svg(B, ink="#0B0A09", acc="#CC4127"))
json.dump({"raisedown": A, "downeg": B}, open(os.path.join(out, "brands.json"), "w"))
print("A", A["w"], A["h"], "B", B["w"], B["h"])
