"""Lage: Was ist in der Nähe? Echte Karte (OpenStreetMap, umgefärbt) mit nummerierten Punkten + Liste.
Zeiten am 22.12.2026 mit dem OpenStreetMap-Routenplaner (zu Fuß / Auto) geprüft und aufgerundet; Haus = Hinterer Johannishof 49.7764, 9.9149.
Kartenausschnitt: images/karte/umgebung(.webp|-sm.webp), Zoom 15, Grenzen N/S/W/E unten."""
import math

N, S, W, E = 49.8075, 49.7655, 9.8995, 9.9465
HOME = (49.77637, 9.91495)

WALK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M9 12l2-4 3 2 3 1M11 8l-3 2-1 3"/></svg>'
CAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16v-4l2-5h12l2 5v4zM4 16v2M20 16v2M4 12h16"/><circle cx="7.5" cy="14" r=".6"/><circle cx="16.5" cy="14" r=".6"/></svg>'

GROUPS = [
  ('walk', 'Zu Fuß vom Haus', WALK, [
    ('15', 'Frankenwarte', 'Aussichtsturm im Wald', (49.78182, 9.90691)),
    ('15', 'Schützenhof', 'Gasthaus mit Terrasse', (49.77998, 9.92339)),
    ('20', 'Käppele und Nikolaushof', 'Wallfahrtskirche von Balthasar Neumann, daneben Restaurant mit Blick auf die Stadt', (49.78400, 9.92190)),
    ('40', 'Festung Marienberg', 'über die Weinberge hinunter', (49.78980, 9.91924)),
  ]),
  ('car', 'Mit dem Auto oder Taxi', CAR, [
    ('8', 'Dallenbergbad', 'Freibad im Sommer', (49.76923, 9.93738)),
    ('10', 'Altstadt und Alte Mainbrücke', 'Brückenschoppen, Dom, Marktplatz', (49.79300, 9.92589)),
    ('12', 'Residenz', 'UNESCO-Welterbe mit Hofgarten', (49.79281, 9.93918)),
    ('12', 'Juliusspital und Bürgerspital', 'Weingüter mit Weinstuben', (49.79680, 9.93360)),
    ('15', 'Hauptbahnhof', 'ICE nach Frankfurt, München, Berlin', (49.80152, 9.93598)),
    ('15', 'Weingut am Stein', 'Weinberg über der Stadt', (49.80536, 9.92834)),
  ]),
]


def _merc(lat):
    return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))


def pos(lat, lon):
    x = (lon - W) / (E - W) * 100
    y = (_merc(N) - _merc(lat)) / (_merc(N) - _merc(S)) * 100
    return f'left:{x:.2f}%;top:{y:.2f}%'


def build():
    pins, lists, n = [], [], 0
    for kind, title, icon, items in GROUPS:
        rows = ''
        for mins, name, note, ll in items:
            n += 1
            side = ' nmap__pin--l' if (ll[1] - W) / (E - W) > .55 else ''
            pins.append(f'<span class="nmap__pin nmap__pin--{kind}{side}" data-n="{n}" style="{pos(*ll)}"><i>{n}</i><b>{name}</b></span>')
            rows += (f'<li class="near__row" data-n="{n}"><span class="near__pin near__pin--{kind}" aria-hidden="true">{n}</span>'
                     f'<div class="near__txt"><h4 class="near__name">{name}</h4><p class="near__note">{note}</p></div>'
                     f'<p class="near__time"><span class="near__num">{mins}</span><span class="near__unit">Min.</span></p></li>')
        lists.append(f'<div class="near__group"><h3 class="near__h">{icon}{title}</h3><ul class="near__rows">{rows}</ul></div>')
    home = f'<span class="nmap__home" style="{pos(*HOME)}"><i></i><b>Der Johannishof</b></span>'
    fig = ('<figure class="nmap">'
           '<div class="nmap__frame"><picture><source media="(max-width: 600px)" srcset="images/karte/umgebung-sm.webp">'
           '<img src="images/karte/umgebung.webp" width="1095" height="1516" loading="lazy" decoding="async" '
           'alt="Karte von Würzburg mit dem Johannishof am Nikolausberg und den Orten aus der Liste"></picture>'
           f'<div class="nmap__layer" aria-hidden="true">{home}{"".join(pins)}</div></div>'
           '<figcaption>Karte: © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap-Mitwirkende</a></figcaption>'
           '</figure>')
    return f'<div class="near__layout">{fig}<div class="near__list">{"".join(lists)}</div></div>'
