"""Draws the step-by-step pictures for Units 5 and 6 (our own drawings, no book pictures).

Run:  python3 tools/make_pictures_unit05_06.py
Writes SVG files into img/unit5/ and img/unit6/. Each step picture shows everything so far,
and the new part of that step is drawn in orange so students can see what to add.
"""
import os

ROOT = os.path.join(os.path.dirname(__file__), "..")
INK, NEW, FONT = "#333", "#F57C00", "Arial, Helvetica, sans-serif"


def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'<rect width="{w}" height="{h}" fill="#fff"/>{body}</svg>')


def text(x, y, s, size=20, fill=INK, weight="bold", anchor="middle"):
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}">{s}</text>'


def save(folder, name, content):
    with open(os.path.join(ROOT, "img", folder, name), "w", encoding="utf-8") as f:
        f.write(content)


def steps(folder, gid, layers, w, h):
    """layers[k] = (plain drawing, coloured drawing or None). Step k shows layers 0..k, the newest in orange."""
    n = len(layers)
    for k in range(n):
        body = ""
        for j in range(k + 1):
            line, colour = layers[j]
            if j == k and j < n - 1:
                body += line.replace("{C}", NEW).replace("{W}", "4")
            else:
                body += line.replace("{C}", INK).replace("{W}", "3")
        if k == n - 1:  # last step: colour on top
            body = "".join(c or "" for _, c in layers) + "".join(l.replace("{C}", INK).replace("{W}", "3") for l, _ in layers)
        save(folder, f"{gid}-{k + 1}.svg", svg(w, h, body))


# ------------------------------------------------------------------ UNIT 5: MY DREAM HOUSE (a diagram, seen from above)
W, H = 640, 440
house = [
    (f'<rect x="60" y="40" width="520" height="300" rx="4" fill="none" stroke="{{C}}" stroke-width="{{W}}"/>'
     f'<path d="M290 340 h60" stroke="#fff" stroke-width="8"/><path d="M290 340 v24 M350 340 v24" stroke="{{C}}" stroke-width="{{W}}"/>', None),
    (f'<path d="M260 40 v300 M60 190 h200 M260 210 h320 M420 40 v170" fill="none" stroke="{{C}}" stroke-width="{{W}}"/>'
     f'<path d="M150 190 h40 M330 210 h40 M420 110 v40 M260 250 v40" stroke="#fff" stroke-width="7"/>', None),
    (f'<rect x="85" y="65" width="90" height="100" rx="8" fill="none" stroke="{{C}}" stroke-width="{{W}}"/><rect x="95" y="72" width="70" height="22" rx="6" fill="none" stroke="{{C}}" stroke-width="2"/>'
     f'<circle cx="160" cy="255" r="34" fill="none" stroke="{{C}}" stroke-width="{{W}}"/>'
     + "".join(f'<circle cx="{160 + 48 * dx}" cy="{255 + 48 * dy}" r="10" fill="none" stroke="{{C}}" stroke-width="2"/>' for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
     + f'<rect x="300" y="60" width="90" height="40" rx="10" fill="none" stroke="{{C}}" stroke-width="{{W}}"/><rect x="455" y="60" width="90" height="110" rx="8" fill="none" stroke="{{C}}" stroke-width="{{W}}"/>'
     + "".join(f'<circle cx="{x}" cy="{y}" r="16" fill="none" stroke="{{C}}" stroke-width="{{W}}"/>' for x, y in ((320, 280), (380, 300), (450, 275), (520, 300), (480, 250))), None),
    (text(200, 182, "Bedroom") + text(160, 330, "Kitchen") + text(340, 140, "Living room") + text(500, 195, "Bedroom") + text(420, 330, "Flower garden"),
     '<rect x="60" y="40" width="200" height="150" fill="#E3F2FD"/><rect x="60" y="190" width="200" height="150" fill="#FFF3E0"/>'
     '<rect x="260" y="40" width="160" height="170" fill="#F3E5F5"/><rect x="420" y="40" width="160" height="170" fill="#E8F5E9"/>'
     '<rect x="260" y="210" width="320" height="130" fill="#DCEDC8"/>'
     + "".join(f'<circle cx="{x}" cy="{y}" r="15" fill="{c}"/>' for x, y, c in ((320, 280, "#F48FB1"), (380, 300, "#FFD54F"), (450, 275, "#CE93D8"), (520, 300, "#F48FB1"), (480, 250, "#FFD54F")))),
]
steps("unit5", "house", house, W, H)

# ------------------------------------------------------------------ UNIT 5: A STORY IN 4 BOXES (illustrations in order)
BOX = [(30, 30), (330, 30), (30, 240), (330, 240)]


def worm(x, y, s=1.0, c="{C}", sad=False):
    body = "".join(f'<circle cx="{x + k * 18 * s}" cy="{y}" r="{11 * s}" fill="none" stroke="{c}" stroke-width="{{W}}"/>' for k in range(4))
    hx = x + 4 * 18 * s
    face = f'<circle cx="{hx}" cy="{y - 6 * s}" r="{14 * s}" fill="none" stroke="{c}" stroke-width="{{W}}"/><circle cx="{hx + 5 * s}" cy="{y - 9 * s}" r="2.5" fill="{c}"/>'
    return body + face


def sun(x, y, r=26):
    rays = "".join(f'<path d="M{x} {y} l0 0" />' for _ in range(1))
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{{C}}" stroke-width="{{W}}"/>'
            + "".join(f'<path d="M{x + (r + 6) * c} {y + (r + 6) * s} L{x + (r + 18) * c} {y + (r + 18) * s}" stroke="{{C}}" stroke-width="3"/>'
                      for c, s in ((1, 0), (-1, 0), (0, 1), (0, -1), (.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7)))) + rays


story = [
    ("".join(f'<rect x="{x}" y="{y}" width="280" height="190" rx="10" fill="none" stroke="{{C}}" stroke-width="{{W}}"/>' + text(x + 18, y + 26, str(k + 1), 22, "{C}")
             for k, (x, y) in enumerate(BOX)), None),
    (sun(250, 80) + worm(70, 180) + worm(140, 195, .7) + '<path d="M40 205 h250" stroke="{C}" stroke-width="3"/>'
     + '<path d="M370 170 q90 -110 180 0" fill="none" stroke="{C}" stroke-width="{W}"/>' + worm(410, 190, .8)
     + '<circle cx="520" cy="160" r="16" fill="none" stroke="{C}" stroke-width="{W}"/><path d="M514 146 l-4 -26 M526 146 l4 -26" stroke="{C}" stroke-width="{W}"/>', None),
    (sun(250, 290) + worm(60, 390) + text(185, 330, "?!", 28, "{C}")
     + '<path d="M590 400 q-60 -60 -120 0 q60 30 120 0z" fill="none" stroke="{C}" stroke-width="{W}"/>' + worm(470, 368, .7)
     + '<rect x="350" y="370" width="50" height="24" rx="6" fill="none" stroke="{C}" stroke-width="{W}"/><circle cx="362" cy="396" r="6" fill="none" stroke="{C}" stroke-width="3"/><circle cx="390" cy="396" r="6" fill="none" stroke="{C}" stroke-width="3"/>'
     + '<path d="M350 380 q-12 -25 0 -45 q-14 -22 4 -45" fill="none" stroke="{C}" stroke-width="3"/>'
     + '<path d="M455 330 l15 -40 l15 40z M500 330 l12 -30 l12 30z" fill="none" stroke="{C}" stroke-width="3"/><path d="M470 285 q10 -20 0 -30 M512 295 q10 -18 0 -28" fill="none" stroke="{C}" stroke-width="3"/>', None),
    ("", '<rect x="30" y="30" width="280" height="190" rx="10" fill="#FFF8E1"/><rect x="330" y="30" width="280" height="190" rx="10" fill="#EFEBE9"/>'
         '<rect x="30" y="240" width="280" height="190" rx="10" fill="#E8F5E9"/><rect x="330" y="240" width="280" height="190" rx="10" fill="#FFF3E0"/>'
         '<circle cx="250" cy="80" r="26" fill="#FFD54F"/><circle cx="250" cy="290" r="26" fill="#FFD54F"/>'
         + "".join(f'<circle cx="{x + k * 18 * s}" cy="{y}" r="{11 * s}" fill="#AED581"/>' for x, y, s in ((70, 180, 1), (140, 195, .7), (410, 190, .8), (60, 390, 1), (470, 368, .7)) for k in range(4))
         + "".join(f'<circle cx="{x + 72 * s}" cy="{y - 6 * s}" r="{14 * s}" fill="#9CCC65"/>' for x, y, s in ((70, 180, 1), (140, 195, .7), (410, 190, .8), (60, 390, 1), (470, 368, .7)))
         + '<path d="M590 400 q-60 -60 -120 0 q60 30 120 0z" fill="#81C784"/><path d="M350 380 q-12 -25 0 -45 q-14 -22 4 -45" stroke="#9E9E9E" stroke-width="12" fill="none" opacity=".5"/>'
         '<path d="M455 330 l15 -40 l15 40z M500 330 l12 -30 l12 30z" fill="#FF7043"/><rect x="350" y="370" width="50" height="24" rx="6" fill="#EF5350"/>'),
]
steps("unit5", "story", story, 640, 460)

# ------------------------------------------------------------------ UNIT 6: LOTUS PATTERN (like the stucco base of a chedi)
LW, LH = 640, 300
PET = [(80 + 80 * k) for k in range(7)]
lotus = [
    ('<path d="M40 230 h560 M40 250 h560 M40 70 h560" stroke="{C}" stroke-width="{W}"/>', None),
    ("".join(f'<path d="M{x - 38} 230 C{x - 38} 150 {x - 15} 110 {x} 80 C{x + 15} 110 {x + 38} 150 {x + 38} 230" fill="none" stroke="{{C}}" stroke-width="{{W}}"/>' for x in PET), None),
    ("".join(f'<path d="M{x - 20} 230 C{x - 20} 170 {x - 8} 140 {x} 120 C{x + 8} 140 {x + 20} 170 {x + 20} 230" fill="none" stroke="{{C}}" stroke-width="{{W}}"/>' for x in PET)
     + "".join(f'<path d="M{x + 40} 230 C{x + 40} 190 {x + 40} 170 {x + 40} 160" stroke="{{C}}" stroke-width="2"/>' for x in PET[:-1]), None),
    ("", '<rect x="40" y="70" width="560" height="180" fill="#8D6E63" opacity=".25"/>'
         + "".join(f'<path d="M{x - 38} 230 C{x - 38} 150 {x - 15} 110 {x} 80 C{x + 15} 110 {x + 38} 150 {x + 38} 230z" fill="#FFCA28"/>'
                   f'<path d="M{x - 20} 230 C{x - 20} 170 {x - 8} 140 {x} 120 C{x + 8} 140 {x + 20} 170 {x + 20} 230z" fill="#FFF59D"/>' for x in PET)
         + '<rect x="40" y="230" width="560" height="20" fill="#FFB300"/>'),
]
steps("unit6", "lotus", lotus, LW, LH)

# ------------------------------------------------------------------ UNIT 6: YI PENG LANTERN (northern lantern festival)
lantern = [
    ('<path d="M250 80 C200 90 190 150 200 260 C205 300 235 320 320 320 C405 320 435 300 440 260 C450 150 440 90 390 80 C360 70 280 70 250 80z" fill="none" stroke="{C}" stroke-width="{W}"/>', None),
    ('<ellipse cx="320" cy="320" rx="100" ry="14" fill="none" stroke="{C}" stroke-width="{W}"/><path d="M280 332 l40 40 l40 -40 M320 372 v10" fill="none" stroke="{C}" stroke-width="3"/>'
     '<path d="M310 382 q10 -25 20 0 q-10 15 -20 0z" fill="none" stroke="{C}" stroke-width="3"/>', None),
    ('<path d="M205 140 h230 M200 200 h240 M203 260 h234" stroke="{C}" stroke-width="3"/>'
     + "".join(f'<path d="M{x} 140 l15 -18 l15 18" fill="none" stroke="{{C}}" stroke-width="3"/>' for x in range(215, 420, 40))
     + "".join(f'<circle cx="{x}" cy="230" r="8" fill="none" stroke="{{C}}" stroke-width="3"/>' for x in range(230, 420, 40)), None),
    ("", '<rect width="640" height="440" fill="#1A237E"/>'
         + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#FFF9C4"/>' for x, y in ((60, 50), (120, 130), (560, 60), (590, 200), (90, 330), (520, 380), (40, 230), (600, 300)))
         + '<ellipse cx="320" cy="200" rx="200" ry="180" fill="#FFB74D" opacity=".25"/>'
         '<path d="M250 80 C200 90 190 150 200 260 C205 300 235 320 320 320 C405 320 435 300 440 260 C450 150 440 90 390 80 C360 70 280 70 250 80z" fill="#FFCC80"/>'
         '<path d="M310 382 q10 -25 20 0 q-10 15 -20 0z" fill="#FFEB3B"/>'),
]
steps("unit6", "lantern", lantern, 640, 440)

# ------------------------------------------------------------------ UNIT 6: HOUSES FIT THE LAND (book p.111)
houses = svg(640, 330,
             '<rect x="10" y="10" width="300" height="310" rx="12" fill="#E3F2FD"/><rect x="330" y="10" width="300" height="310" rx="12" fill="#F1F8E9"/>'
             # river house on stilts
             '<rect x="20" y="245" width="280" height="65" fill="#64B5F6"/><path d="M20 250 q35 -10 70 0 t70 0 t70 0 t70 0" stroke="#fff" stroke-width="3" fill="none"/>'
             '<path d="M80 150 h140 v60 h-140z" fill="#BCAAA4" stroke="#333" stroke-width="3"/><path d="M65 150 L150 95 L235 150z" fill="#8D6E63" stroke="#333" stroke-width="3"/>'
             + "".join(f'<path d="M{x} 210 v90" stroke="#5D4037" stroke-width="7"/>' for x in (92, 135, 178, 210))
             + '<rect x="135" y="170" width="30" height="40" fill="#fff" stroke="#333" stroke-width="2"/>'
             + text(160, 45, "Near a river:", 22) + text(160, 72, "a house on stilts", 20, "#1565C0")
             # hill house with basement
             + '<path d="M330 320 L330 200 Q480 120 630 200 L630 320z" fill="#A5D6A7"/>'
             '<path d="M410 175 h140 v55 h-140z" fill="#BCAAA4" stroke="#333" stroke-width="3"/><path d="M395 175 L480 120 L565 175z" fill="#8D6E63" stroke="#333" stroke-width="3"/>'
             '<path d="M410 230 h140 v50 h-140z" fill="#795548" stroke="#333" stroke-width="3"/><path d="M420 240 h120 v30 h-120z" fill="none" stroke="#FFE0B2" stroke-width="2" stroke-dasharray="6 5"/>'
             + text(480, 300, "basement", 18, "#fff") + text(480, 45, "In the hills:", 22) + text(480, 72, "a house with a basement", 20, "#2E7D32"))
save("unit6", "houses.svg", houses)
print("Pictures written to img/unit5 and img/unit6.")
