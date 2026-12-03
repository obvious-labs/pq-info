# Run: python3 scripts/make-badges.py
# Generates the self-attested "PQ ready" badge SVGs into public/badges/.
# Text uses system font stacks (an <img> SVG cannot load web fonts) and
# textLength so the layout holds whichever font the viewer has.
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'badges')
os.makedirs(OUT, exist_ok=True)

SANS = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
MONO = "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
THEMES = {
    '': dict(bg='#ffffff', fg='#111111', mute='#6b6b6b', ok='#157f4b'),
    '-dark': dict(bg='#0a0a0a', fg='#ededed', mute='#9e9e9e', ok='#34b371'),
}
LABEL = 'Post-quantum ready (self-attested)'


def head(w, h):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" '
            f'role="img" aria-label="{LABEL}"><title>{LABEL}</title>')


def strip(c):
    # 272 x 28: filled PQ cell, statement, attestation
    return head(272, 28) + f'''
<rect x="0.5" y="0.5" width="271" height="27" fill="{c['bg']}" stroke="{c['fg']}"/>
<rect width="34" height="28" fill="{c['fg']}"/>
<text x="17" y="18.5" text-anchor="middle" font-family="{MONO}" font-size="12" font-weight="600" fill="{c['bg']}" textLength="16">PQ</text>
<text x="44" y="18" font-family="{SANS}" font-size="11" font-weight="600" fill="{c['fg']}" textLength="124">POST-QUANTUM READY</text>
<rect x="177" y="11" width="6" height="6" fill="{c['ok']}"/>
<text x="190" y="17.5" font-family="{MONO}" font-size="9" fill="{c['mute']}" textLength="72">SELF-ATTESTED</text>
</svg>
'''


def seal(c):
    # 96 x 96 square seal
    return head(96, 96) + f'''
<rect x="0.75" y="0.75" width="94.5" height="94.5" fill="{c['bg']}" stroke="{c['fg']}" stroke-width="1.5"/>
<rect x="10" y="10" width="6" height="6" fill="{c['ok']}"/>
<text x="48" y="47" text-anchor="middle" font-family="{MONO}" font-size="32" font-weight="600" fill="{c['fg']}" textLength="40">PQ</text>
<text x="48" y="63" text-anchor="middle" font-family="{SANS}" font-size="11" font-weight="600" fill="{c['fg']}" textLength="44">READY</text>
<rect x="10" y="72" width="76" height="1" fill="{c['fg']}" opacity="0.2"/>
<text x="48" y="85" text-anchor="middle" font-family="{MONO}" font-size="8" fill="{c['mute']}" textLength="70">SELF-ATTESTED</text>
</svg>
'''


def card(c):
    # 232 x 64: outlined PQ square, two lines
    return head(232, 64) + f'''
<rect x="0.5" y="0.5" width="231" height="63" fill="{c['bg']}" stroke="{c['fg']}" stroke-opacity="0.25"/>
<rect x="12.75" y="12.75" width="38.5" height="38.5" fill="none" stroke="{c['fg']}" stroke-width="1.5"/>
<text x="32" y="37.5" text-anchor="middle" font-family="{MONO}" font-size="16" font-weight="600" fill="{c['fg']}" textLength="21">PQ</text>
<text x="64" y="29" font-family="{SANS}" font-size="14" font-weight="600" fill="{c['fg']}" textLength="132">Post-quantum ready</text>
<rect x="64" y="39" width="6" height="6" fill="{c['ok']}"/>
<text x="76" y="46" font-family="{MONO}" font-size="10" fill="{c['mute']}" textLength="140">Self-attested · pq.info</text>
</svg>
'''


for name, fn in [('pq-ready-strip', strip), ('pq-ready-seal', seal), ('pq-ready-card', card)]:
    for suffix, colours in THEMES.items():
        path = f'{OUT}/{name}{suffix}.svg'
        open(path, 'w').write(fn(colours))
        print(path)
