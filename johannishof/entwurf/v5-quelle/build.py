#!/usr/bin/env python3
"""Baut johannishof/neu.html (Design v5 „Film“) aus den Fotos und Texten."""
import re, sys
from pathlib import Path
from PIL import Image

ROOT = Path('/home/user/Webseite-/johannishof')
sys.path.insert(0, str(Path(__file__).parent))
from photos import GROUPS  # noqa: E402

ALT = {k: v for _, items in GROUPS for k, v in items}
ALT.update({
    'luft/pool-stadt': 'Luftbild: das Haus mit Pool, dahinter Würzburg',
    'luft/haus-terrasse': 'Luftbild: Haus, Terrasse und Pool',
    'luft/anwesen': 'Luftbild: das ganze Anwesen über dem Maintal',
})

def ratio(key):
    w, h = Image.open(ROOT / f'images/{key}.webp').size
    return w / h

def fig(key, sizes, lead=False):
    r = ratio(key)
    alt = ALT[key]
    cls = 'ph lead' if lead else 'ph'
    return (f'<a class="{cls}" href="images/{key}.webp" style="--r:{r:.3f}" data-alt="{alt}">'
            f'<img src="images/{key}-sm.webp" srcset="images/{key}-sm.webp 800w, images/{key}.webp 1600w" '
            f'sizes="{sizes}" alt="{alt}" loading="lazy" decoding="async"></a>')

def rows(spec):
    """spec: Liste von Zeilen, jede Zeile Liste von Bild-Schlüsseln. Breiten folgen dem Seitenverhältnis."""
    out = []
    for row in spec:
        tot = sum(ratio(k) for k in row)
        widest = max(row, key=ratio) if len(row) == 3 else None
        figs = ''.join(fig(k, f'(min-width: 800px) {round(100 * ratio(k) / tot)}vw, {100 if len(row) == 1 or k == widest else 60}vw', k == widest) for k in row)
        out.append(f'<div class="row row--{len(row)}">{figs}</div>')
    return '\n      '.join(out)

CHAPTERS = [
    ('draussen', 'Der Garten', 'Pool, Sauna und Terrasse liegen hinter dem Haus, nur für Ihre Gruppe.', [
        ['aussen/pool-sauna'],
        ['aussen/terrasse-pool', 'aussen/pool-liegewiese', 'aussen/pool-kraeuter'],
        ['aussen/terrasse-tafel', 'aussen/outdoor-kueche'],
        ['aussen/sauna-innen', 'aussen/pool-sauna-2', 'aussen/blick-tuer-pool'],
        ['aussen/terrasse-lounge', 'aussen/ausblick-garten'],
    ]),
    ('wohnen', 'Die Stuben', 'Holzbalken, Kachelofen und alte fränkische Möbel. Am großen Tisch sitzen zwölf.', [
        ['innen/bauernstube'],
        ['innen/gute-stube', 'innen/wohnzimmer', 'innen/kamin'],
        ['innen/wohnzimmer-tv', 'innen/klavier', 'innen/sofa-detail'],
    ]),
    ('kueche', 'Kochen und Essen', 'Kochinsel, Gasherd mit sechs Flammen und eine Eckbank unter dem Sprossenfenster.', [
        ['innen/kueche', 'innen/kueche-detail'],
        ['innen/kueche-2', 'innen/essecke'],
    ]),
    ('schlafen', 'Schlafen', 'Fünf Schlafzimmer, Bettwäsche und Handtücher sind dabei.', [
        ['innen/schlafzimmer-1', 'innen/bett-detail'],
        ['innen/schlafzimmer-2', 'innen/schlafzimmer-3'],
        ['innen/detail-uhr', 'innen/schlafzimmer-4', 'innen/schreibtisch-2'],
        ['innen/bad', 'innen/dusche', 'innen/bad-detail'],
    ]),
]

def chapter(cid, title, lead, spec):
    return f'''<section class="chap" id="{cid}" aria-labelledby="h-{cid}">
  <header class="chap__head wrap">
    <h2 id="h-{cid}">{title}</h2>
    <p>{lead}</p>
  </header>
  <div class="mosaic">
      {rows(spec)}
  </div>
</section>'''

index = (ROOT / 'index.html').read_text()
ld = re.search(r'<script type="application/ld\+json">.*?</script>', index, re.S).group(0)
faq = re.findall(r'<details><summary>.*?</details>', index, re.S)

tpl = (Path(__file__).parent / 'template.html').read_text()
html = (tpl.replace('{{LD}}', ld)
           .replace('{{DRAUSSEN}}', chapter(*CHAPTERS[0]))
           .replace('{{INNEN}}', '\n\n'.join(chapter(*c) for c in CHAPTERS[1:]))
           .replace('{{FAQ}}', '\n      '.join(faq)))
assert '{{' not in html
(ROOT / 'neu.html').write_text(html)
print('ok', html.count('class="ph'), 'Fotos,', len(faq), 'Fragen')
