"""Lage: Was ist in der Nähe? Große Minuten-Zahlen, getrennt nach zu Fuß und Auto.
Zeiten aus OpenStreetMap-Koordinaten (Photon) geschätzt und gerundet; Haus = Hinterer Johannishof 49.7764, 9.9149."""

WALK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M9 12l2-4 3 2 3 1M11 8l-3 2-1 3"/></svg>'
CAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16v-4l2-5h12l2 5v4zM4 16v2M20 16v2M4 12h16"/><circle cx="7.5" cy="14" r=".6"/><circle cx="16.5" cy="14" r=".6"/></svg>'

GROUPS = [
  ('Zu Fuß vom Haus', WALK, 'Min.', [
    ('', 'Kneipp-Garten', 'Wassertreten und Wiesen', 'Nebenan'),
    ('10', 'Frankenwarte', 'Aussichtsturm im Wald'),
    ('15', 'Schützenhof', 'Gasthaus mit Terrasse'),
    ('15', 'Nikolaushof', 'Restaurant mit Blick auf die Stadt'),
    ('20', 'Käppele', 'Wallfahrtskirche von Balthasar Neumann'),
    ('30', 'Festung Marienberg', 'über die Weinberge hinunter'),
  ]),
  ('Mit dem Auto oder Taxi', CAR, 'Min.', [
    ('8', 'Dallenbergbad', 'Freibad im Sommer'),
    ('10', 'Altstadt und Alte Mainbrücke', 'Brückenschoppen, Dom, Marktplatz'),
    ('12', 'Residenz', 'UNESCO-Welterbe mit Hofgarten'),
    ('12', 'Juliusspital und Bürgerspital', 'Weingüter mit Weinstuben'),
    ('15', 'Hauptbahnhof', 'ICE nach Frankfurt, München, Berlin'),
    ('15', 'Weingut am Stein', 'Weinberg über der Stadt'),
  ]),
]

def build():
    out = []
    for title, icon, unit, items in GROUPS:
        cards = ''
        for it in items:
            mins, name, note = it[:3]
            big = it[3] if len(it) > 3 else mins
            u = '' if len(it) > 3 else f'<span class="near__unit">{unit}</span>'
            cls = 'near__num near__num--word' if len(it) > 3 else 'near__num'
            cards += (f'<li class="near__card"><p class="near__time"><span class="{cls}">{big}</span>{u}</p>'
                      f'<h4 class="near__name">{name}</h4><p class="near__note">{note}</p></li>')
        out.append(f'<div class="near__group"><h3 class="near__h">{icon}{title}</h3><ul class="near__cards">{cards}</ul></div>')
    return '\n'.join(out)
