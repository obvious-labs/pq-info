# Run: python3 scripts/make-badges.py
# Generates the "post-quantum ready" badge SVGs into public/badges/.
#
# The shared emblem is a point lattice (ML-KEM is lattice-based) with one
# highlighted point. Text uses system font stacks, because an SVG loaded via
# <img> cannot fetch web fonts, and textLength so the layout holds whichever
# font the viewer has.
import math
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'badges')
os.makedirs(OUT, exist_ok=True)

SANS = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
MONO = "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
THEMES = {
    '': dict(bg='#ffffff', fg='#111111', mute='#6b6b6b', ok='#157f4b', on_ok='#ffffff'),
    '-dark': dict(bg='#0a0a0a', fg='#ededed', mute='#9e9e9e', ok='#34b371', on_ok='#0a0a0a'),
}
LABEL = 'Post-quantum ready'


def head(w, h):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" '
            f'role="img" aria-label="{LABEL}"><title>{LABEL}</title>')


def n(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


def lattice(ox, oy, a, b, keep, colour, r, opacity):
    """Dots at origin + i*a + j*b for every point where keep(x, y) is true."""
    dots = []
    for i in range(-20, 21):
        for j in range(-20, 21):
            x, y = ox + i * a[0] + j * b[0], oy + i * a[1] + j * b[1]
            if keep(x, y):
                dots.append(f'<circle cx="{n(x)}" cy="{n(y)}" r="{r}"/>')
    return f'<g fill="{colour}" opacity="{opacity}">' + ''.join(dots) + '</g>'


def check(cx, cy, s, colour, width):
    """Check mark centred on (cx, cy); s is its half-width."""
    return (f'<path d="M{n(cx - s)} {n(cy)}l{n(s * 0.7)} {n(s * 0.7)}l{n(s * 1.3)} {n(-s * 1.4)}" fill="none" '
            f'stroke="{colour}" stroke-width="{width}" stroke-linecap="square"/>')


def strip(c):
    # 264 x 32: lattice emblem cell, statement, site, green check cell
    w, h = 264, 32
    mark = ''
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            x, y = 18 + i * 6 + j * 3, 16 + j * 5.2
            centre = i == 0 and j == 0
            mark += (f'<circle cx="{n(x)}" cy="{n(y)}" r="{1.9 if centre else 1.3}" '
                     f'fill="{c["ok"] if centre else c["bg"]}"{"" if centre else " opacity=\"0.85\""}/>')
    return head(w, h) + f'''
<rect x="0.5" y="0.5" width="{w - 1}" height="{h - 1}" fill="{c['bg']}" stroke="{c['fg']}"/>
<rect width="36" height="{h}" fill="{c['fg']}"/>
{mark}
<text x="48" y="20.5" font-family="{SANS}" font-size="11.5" font-weight="700" fill="{c['fg']}" textLength="132">POST-QUANTUM READY</text>
<text x="190" y="20" font-family="{MONO}" font-size="9" fill="{c['mute']}" textLength="34">PQ.INFO</text>
<rect x="{w - 32}" width="32" height="{h}" fill="{c['ok']}"/>
{check(w - 16.5, 16.5, 5, c['on_ok'], 2)}
</svg>
'''


def seal(c):
    # 128 x 128 round seal: ring text, lattice field, monogram, check
    def inside(x, y):
        in_disc = math.hypot(x - 64, y - 64) < 37
        behind_text = 38 < x < 90 and 44 < y < 72
        behind_check = math.hypot(x - 64, y - 88) < 12
        return in_disc and not behind_text and not behind_check

    field = lattice(64, 64, (8, 0), (4, 6.93), inside, c['fg'], 1.1, 0.3)
    return head(128, 128) + f'''
<defs>
<path id="top" d="M14 64a50 50 0 0 1 100 0"/>
<path id="bottom" d="M7 64a57 57 0 0 0 114 0"/>
</defs>
<circle cx="64" cy="64" r="63" fill="{c['bg']}" stroke="{c['fg']}" stroke-width="1.5"/>
<circle cx="64" cy="64" r="41.5" fill="none" stroke="{c['fg']}" stroke-opacity="0.3"/>
{field}
<text font-family="{SANS}" font-size="10.5" font-weight="700" fill="{c['fg']}"><textPath href="#top" startOffset="50%" text-anchor="middle" textLength="136">POST-QUANTUM READY</textPath></text>
<text font-family="{MONO}" font-size="9" fill="{c['mute']}"><textPath href="#bottom" startOffset="50%" text-anchor="middle" textLength="46">PQ.INFO</textPath></text>
<circle cx="10.5" cy="64" r="2" fill="{c['ok']}"/>
<circle cx="117.5" cy="64" r="2" fill="{c['ok']}"/>
<text x="64" y="69" text-anchor="middle" font-family="{MONO}" font-size="30" font-weight="700" fill="{c['fg']}" textLength="38">PQ</text>
<circle cx="64" cy="88" r="9" fill="{c['ok']}"/>
{check(63.6, 88.4, 3.6, c['on_ok'], 1.8)}
</svg>
'''


def card(c):
    # 276 x 80: lattice panel with a highlighted basis, statement, detail
    w, h, p = 276, 80, 80
    a, b = (9, 0), (4.5, 7.8)
    ox, oy = 26.5, 48.8
    field = lattice(ox, oy, a, b, lambda x, y: 5 < x < p - 5 and 5 < y < h - 5, c['bg'], 1.2, 0.4)
    ax, ay = ox + 2 * a[0], oy + 2 * a[1]
    bx, by = ox + 3 * b[0] - a[0], oy - 3 * b[1]
    return head(w, h) + f'''
<rect x="0.5" y="0.5" width="{w - 1}" height="{h - 1}" fill="{c['bg']}" stroke="{c['fg']}"/>
<rect width="{p}" height="{h}" fill="{c['fg']}"/>
{field}
<path d="M{n(ax)} {n(ay)}L{n(ox)} {n(oy)}L{n(bx)} {n(by)}" fill="none" stroke="{c['ok']}" stroke-width="1.5"/>
<circle cx="{n(ox)}" cy="{n(oy)}" r="3" fill="{c['ok']}"/>
<circle cx="{n(ax)}" cy="{n(ay)}" r="2.2" fill="{c['ok']}"/>
<circle cx="{n(bx)}" cy="{n(by)}" r="2.2" fill="{c['ok']}"/>
<text x="96" y="33" font-family="{SANS}" font-size="16" font-weight="700" fill="{c['fg']}" textLength="150">Post-quantum ready</text>
<text x="96" y="50" font-family="{MONO}" font-size="9.5" fill="{c['mute']}" textLength="162">Hybrid ML-KEM key exchange</text>
<circle cx="101" cy="63.5" r="5" fill="{c['ok']}"/>
{check(100.8, 63.7, 2, c['on_ok'], 1.3)}
<text x="111" y="67" font-family="{MONO}" font-size="9.5" fill="{c['fg']}" textLength="42">pq.info</text>
</svg>
'''


for name, fn in [('pq-ready-strip', strip), ('pq-ready-seal', seal), ('pq-ready-card', card)]:
    for suffix, colours in THEMES.items():
        path = os.path.join(OUT, f'{name}{suffix}.svg')
        open(path, 'w').write(fn(colours))
        print(os.path.normpath(path))
