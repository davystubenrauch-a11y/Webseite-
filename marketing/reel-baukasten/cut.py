import json, sys
src, out, c0, c1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); d = c1 - c0
p = json.load(open(src)); p['name'] = sys.argv[5]
inw = lambda t: c0 - 1e-3 <= t < c1 - 1e-3
sh = lambda t: round(t - d, 3) if t >= c1 - 1e-3 else t
p['shots'] = [dict(s, start=sh(s['start']), end=sh(s['end'])) for s in p['shots'] if not (s['start'] >= c0 - 1e-3 and s['end'] <= c1 + 1e-3)]
p['vo'] = [dict(v, at=sh(v['at'])) for v in p['vo'] if not inw(v['at'])]
p['caps'] = [dict(c, a=sh(c['a']), b=sh(c['b'])) for c in p['caps'] if not inw(c['a'])]
p['sfx'] = [[n, sh(t), g] for n, t, g in p['sfx'] if not inw(t)]
for k in ('flashes', 'shakes'): p[k] = [sh(t) for t in p.get(k, []) if not inw(t)]
p['total'] = round(p['total'] - d, 3)
json.dump(p, open(out, 'w'), ensure_ascii=False); print(out, p['total'], [(s['start'], s['end']) for s in p['shots']][-3:])
