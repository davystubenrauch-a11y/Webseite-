"""Lage als gezeichnete Karte: Positionen aus OpenStreetMap (Photon), Zeiten gerundet geschätzt."""
from math import cos, radians, hypot

HOUSE = (49.77637, 9.91495)
LAT0 = 49.787
K = 1000 / 0.040          # Pixel je Grad Breite (viewBox-Einheiten)
KX = K * cos(radians(LAT0))
LON_MIN, LAT_MAX = 9.8925, 49.8085

def xy(lat, lon):
    return round((lon - LON_MIN) * KX, 1), round((LAT_MAX - lat) * K, 1)

# (id, Name, Zusatz, Zeit, lat, lon, Label-Seite)
GROUPS = [
  ('fuss', 'Zu Fuß', 'Vom Gartentor in den Wald und zu den Gasthäusern am Nikolausberg.', [
    ('frankenwarte', 'Frankenwarte', 'Aussichtsturm im Wald', 'ca. 10 Min. zu Fuß', 49.78182, 9.90691, 'l'),
    ('schuetzenhof', 'Schützenhof', 'Gasthaus mit Terrasse', 'ca. 15 Min. zu Fuß', 49.77998, 9.92339, 'r'),
    ('nikolaushof', 'Nikolaushof', 'Restaurant mit Blick auf die Stadt', 'ca. 15 Min. zu Fuß', 49.78356, 9.92187, 'l'),
    ('kaeppele', 'Käppele', 'Wallfahrtskirche von Balthasar Neumann', 'ca. 20 Min. zu Fuß', 49.78433, 9.92193, 'r'),
    ('festung', 'Festung Marienberg', 'über Weinberge hinunter', 'ca. 30 Min. zu Fuß', 49.78980, 9.91924, 'l'),
  ]),
  ('stadt', 'In der Stadt', 'Die Altstadt liegt unten am Main, mit Auto oder Taxi in zehn Minuten.', [
    ('mainbruecke', 'Alte Mainbrücke', 'Brückenschoppen mit Blick zur Festung', 'ca. 10 Min. mit dem Auto', 49.79300, 9.92589, 'l'),
    ('markt', 'Marktplatz', 'Altstadt, Dom, Geschäfte', 'ca. 10 Min. mit dem Auto', 49.79432, 9.92898, 'r'),
    ('residenz', 'Residenz', 'UNESCO-Welterbe, Hofgarten', 'ca. 12 Min. mit dem Auto', 49.79281, 9.93918, 'r'),
    ('bahnhof', 'Hauptbahnhof', 'ICE nach Frankfurt, München, Berlin', 'ca. 15 Min. mit dem Auto', 49.80152, 9.93598, 'r'),
    ('dallenberg', 'Dallenbergbad', 'Freibad im Sommer', 'ca. 8 Min. mit dem Auto', 49.76923, 9.93738, 'r'),
  ]),
  ('wein', 'Wein', 'Drei der großen Würzburger Weingüter, und der eigene Weinkeller im Haus.', [
    ('mainmuehle', 'Alte Mainmühle', 'Restaurant an der Mainbrücke', 'ca. 10 Min. mit dem Auto', 49.79315, 9.92700, 'r'),
    ('juliusspital', 'Juliusspital', 'Weingut und Weinstube', 'ca. 12 Min. mit dem Auto', 49.79792, 9.93206, 'l'),
    ('buergerspital', 'Bürgerspital', 'Weingut und Weinstuben', 'ca. 12 Min. mit dem Auto', 49.79573, 9.93518, 'r'),
    ('amstein', 'Weingut am Stein', 'Weinberg über der Stadt', 'ca. 15 Min. mit dem Auto', 49.80536, 9.92834, 'l'),
  ]),
]

MAIN = [(49.7555, 9.9480), (49.7703, 9.9390), (49.7790, 9.9305), (49.7860, 9.9251), (49.7930, 9.9259), (49.7987, 9.9228), (49.8100, 9.9200)]

def smooth(pts):
    p = [xy(*a) for a in pts]
    d = f'M{p[0][0]},{p[0][1]}'
    for i in range(len(p) - 1):
        p0 = p[i - 1] if i else p[i]; p1, p2 = p[i], p[i + 1]; p3 = p[i + 2] if i + 2 < len(p) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f' C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]},{p2[1]}'
    return d

def build():
    hx, hy = xy(*HOUSE)
    W, H = xy(49.7555, 9.9480)[0], xy(49.7555, 9.9480)[1]
    W, H = 1000 * 0, 0
    W = round((9.9480 - LON_MIN) * KX); H = round((LAT_MAX - 49.7655) * K)
    km = K / 111.2           # Pixel je km
    rings = ''.join(f'<circle cx="{hx}" cy="{hy}" r="{r * km:.0f}" class="map__ring"/>'
                    f'<text x="{hx - r * km * .2:.0f}" y="{hy + r * km * .98 - 8:.0f}" class="map__ringtxt">{t}</text>'
                    for r, t in [(1, '1 km'), (2, '2 km')])
    dots = []
    for gid, _, _, items in GROUPS:
        for iid, name, _, _, la, lo, side in items:
            x, y = xy(la, lo)
            tx = x + 16 if side == 'r' else x - 16
            anchor = 'start' if side == 'r' else 'end'
            dots.append(f'<g class="map__pt" data-g="{gid}" data-id="{iid}" transform="translate({x},{y})">'
                        f'<circle r="7" class="map__dot"/><circle r="16" class="map__halo"/>'
                        f'<text x="{tx - x}" y="5" text-anchor="{anchor}" class="map__lbl">{name}</text></g>')
    svg = f'''<svg class="map__svg" viewBox="0 0 {W} {H}" role="img" aria-label="Gezeichnete Karte: der Johannishof am Nikolausberg, östlich davon der Main und die Altstadt">
  <defs><pattern id="mapgrid" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" class="map__grain"/></pattern></defs>
  <rect width="{W}" height="{H}" fill="url(#mapgrid)"/>
  {rings}
  <path d="{smooth(MAIN)}" class="map__river"/>
  <text class="map__rivertxt" transform="translate({xy(49.7765, 9.9338)[0]},{xy(49.7765, 9.9338)[1]}) rotate(-52)">Main</text>
  <text class="map__area" x="{xy(49.7878, 9.9335)[0]}" y="{xy(49.7878, 9.9335)[1]}">Altstadt</text>
  <text class="map__area" x="{xy(49.7800, 9.9090)[0]}" y="{xy(49.7800, 9.9090)[1] + 30}">Nikolausberg</text>
  <path class="map__route" d="M{hx},{hy}"/>
  {''.join(dots)}
  <g class="map__home" transform="translate({hx},{hy})"><circle r="30" class="map__pulse"/><circle r="11" class="map__house"/><text x="0" y="46" text-anchor="middle" class="map__homelbl">Der Johannishof</text></g>
  <g class="map__north" transform="translate({W - 50},56)"><path d="M0,-26 L9,8 L0,2 L-9,8 Z"/><text y="30" text-anchor="middle">N</text></g>
</svg>'''
    tabs = ''.join(f'<button type="button" class="map__tab" data-tab="{gid}" aria-pressed="{str(i == 0).lower()}">{title}</button>'
                   for i, (gid, title, _, _) in enumerate(GROUPS))
    panels = ''
    for i, (gid, title, lead, items) in enumerate(GROUPS):
        lis = ''.join(f'<li><button type="button" class="map__item" data-id="{iid}" data-x="{xy(la, lo)[0]}" data-y="{xy(la, lo)[1]}">'
                      f'<span class="map__name">{name}</span><span class="map__note">{note}</span><span class="map__time">{t}</span></button></li>'
                      for iid, name, note, t, la, lo, _ in items)
        panels += (f'<div class="map__panel" data-panel="{gid}"{"" if i == 0 else " data-off"}>'
                   f'<h3 class="map__h">{title}</h3><p class="map__lead">{lead}</p><ul class="map__list">{lis}</ul></div>')
    return svg, tabs, panels, (hx, hy)

if __name__ == '__main__':
    print(build()[0][:300])
