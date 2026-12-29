#!/usr/bin/env python3
"""ton-pruefung: das „Gehör“ für unsere Videos. Misst, urteilt nie nach Geschmack.

  python3 scripts/ton-pruefung.py film out/final/M-Kurz.mp4      Mix, Musik und jeder Effekt (Liste aus out/ton/<Name>.json von ton_nacht.py)
  python3 scripts/ton-pruefung.py klang a.wav b.wav …            einzelne Sounds
  python3 scripts/ton-pruefung.py rollen <Ordner>                CLAP: beste 3 je Rolle (Ordner/<rolle>/*.wav)
  python3 scripts/ton-pruefung.py zuhoerer film.mp4 --kosten-ok  zweite KI, zwei getrennte Durchgänge (Schlüssel GEMINI_API_KEY in .env)
  python3 scripts/ton-pruefung.py selbsttest                     prüft die Prüfung an absichtlich kaputten Sounds

Ergebnis: out/ton-pruefung/<Name>/{tabelle.md, werte.json, spektrum.png}
"""
import base64, json, os, re, subprocess, sys, urllib.request
import numpy as np
import librosa, soundfile as sf

FPS = 60; ZIEL = 'out/ton-pruefung'
G = {'schaerfe': .35, 'schaerfe_musik': .12, 'spitze': -1.0, 'lufs': -14.0, 'lufs_tol': .7, 'knack': -38, 'bilder': 2, 'bpm_tol': 2}
TON = ['C', 'Cis', 'D', 'Es', 'E', 'F', 'Fis', 'G', 'As', 'A', 'B', 'H']
DUR = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]); MOLL = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
db = lambda x: 20 * np.log10(max(float(x), 1e-7))

def lade(p):
    if p.endswith('.wav'):
        x, sr = sf.read(p, always_2d=True); return x.T.astype(np.float32), sr
    w = f'{ZIEL}/_tmp_{os.getpid()}.wav'; os.makedirs(ZIEL, exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ac', '2', '-ar', '48000', w], check=True)
    x, sr = sf.read(w, always_2d=True); os.remove(w); return x.T.astype(np.float32), sr

def ffmpeg_laut(p):
    """Lautheit und echte Spitze nach EBU R128 (ffmpeg)."""
    t = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
    t = t[t.rfind('Summary'):]; z = lambda k: float(re.search(k + r':\s+(-?[\d.]+|-inf)', t).group(1).replace('-inf', '-99')); return z('I'), z('Peak'), z('LRA')

def schaerfe(m, sr):
    """Anteil der Energie zwischen 3 und 9 kHz an allem ab 60 Hz (darunter hört man am Handy nichts)."""
    s = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / sr); return float(s[(f >= 3000) & (f <= 9000)].sum() / max(s[f >= 60].sum(), 1e-12))

def rauschen(m, sr):
    """0 = reiner Ton, 1 = weißes Rauschen (spektrale Flachheit, nach Energie gewichtet)."""
    s = np.abs(librosa.stft(m, n_fft=1024, hop_length=256)) ** 2 + 1e-12; return float(np.average(np.exp(np.log(s).mean(0)) / s.mean(0), weights=s.sum(0)))

def huelle(m, sr, ms=2):
    n = max(1, int(sr * ms / 1000)); return np.sqrt(np.convolve(m ** 2, np.ones(n) / n, 'same'))

def klang(x, sr):
    """Alle Messwerte eines einzelnen Sounds."""
    m = x.mean(0); h = huelle(m, sr); sp = np.abs(x).max(); mx = h.max() or 1e-9; laut = np.where(h > mx * 10 ** (-50 / 20))[0]
    a, e = (laut[0], laut[-1]) if len(laut) else (0, len(m)); top = int(np.argmax(h > mx * .9)); t10 = int(np.argmax(h > mx * .1))
    k = 2; kn = lambda s: db(np.abs(s).max() / max(sp, 1e-9))  # Pegel ganz am Rand gegen die Spitze: steht dort noch Ton, knackt es
    r = {'dauer_ms': round((e - a) / sr * 1000), 'spitze_db': round(db(sp), 1), 'rms_db': round(db(np.sqrt((m[a:e + 1] ** 2).mean())), 1), 'anschlag_ms': round((top - t10) / sr * 1000, 1), 'beginn_ms': round(a / sr * 1000, 1), 'schaerfe': round(schaerfe(m, sr), 3), 'rauschen': round(rauschen(m, sr), 3), 'knack_anfang_db': round(kn(x[:, :k]), 1), 'knack_ende_db': round(kn(x[:, -k:]), 1)}
    # Tonhöhe nur, wenn der Sound wirklich klingt
    f = np.fft.rfftfreq(len(m) * 2, 1 / sr); s = np.abs(np.fft.rfft(m * np.hanning(len(m)), len(m) * 2)); g = (f > 50) & (f < 4000); i = np.argmax(s * g); eng = (np.abs(np.log2(np.maximum(f, 1) / f[i])) < 1 / 12); kon = (s[eng] ** 2).sum() / max((s[g] ** 2).sum(), 1e-12)
    r['ton'] = TON[int(round(69 + 12 * np.log2(f[i] / 440))) % 12] if kon > .4 and r['rauschen'] < .2 and r['dauer_ms'] > 60 else None; r['hz'] = round(float(f[i])) if r['ton'] else None
    return r

def maengel(r, rolle='effekt'):
    p = []
    if r['schaerfe'] > G['schaerfe']: p.append((f"schrill ({r['schaerfe'] * 100:.0f} % zwischen 3 und 9 kHz)", 'Tiefpass bei 3 kHz oder tiefer stimmen'))
    if r['knack_anfang_db'] > G['knack']: p.append((f"Knacken am Anfang ({r['knack_anfang_db']} dB)", '3 ms einblenden'))
    if r['knack_ende_db'] > G['knack']: p.append((f"Knacken am Ende ({r['knack_ende_db']} dB)", '20 ms ausblenden'))
    if r['rauschen'] > .3: p.append((f"rauscht (Flachheit {r['rauschen']})", 'durch einen tonalen Klang ersetzen'))
    if r['spitze_db'] > -.1: p.append(('übersteuert', 'leiser'))
    return p

def tonart(m, sr):
    c = librosa.feature.chroma_cqt(y=librosa.effects.harmonic(m), sr=sr).mean(1); w = [(np.corrcoef(np.roll(p, i), c)[0, 1], i, n) for n, p in (('Dur', DUR), ('Moll', MOLL)) for i in range(12)]; w.sort(reverse=True)
    q, i, n = w[0]; leiter = [0, 2, 4, 5, 7, 9, 11] if n == 'Dur' else [0, 2, 3, 5, 7, 8, 10]; return {'name': f'{TON[i]}-{n}', 'sicher': round(float(q - w[1][0]), 3), 'zweite': f'{TON[w[1][1]]}-{w[1][2]}', 'leiter': [TON[(i + s) % 12] for s in leiter]}

def musik(m, sr):
    b, s = librosa.beat.beat_track(y=m, sr=sr, units='time'); b = float(np.atleast_1d(b)[0]); on = librosa.onset.onset_strength(y=m, sr=sr); st = np.interp(s, librosa.times_like(on, sr=sr), on)
    takt = 4 if len(st) < 12 else max((3, 4), key=lambda n: max(st[i::n].mean() for i in range(n)) / st.mean()); return {'bpm': round(b, 1), 'takt': f'{takt}/4 (geschätzt)', 'schlaege_s': [round(float(x), 3) for x in s], 'tonart': tonart(m, sr)}

def bewegung(video):
    """Wie stark ändert sich jedes Bild gegenüber dem vorigen (klein gerechnet)?"""
    roh = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-vf', 'scale=108:192,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout; b = np.frombuffer(roh, np.uint8).reshape(-1, 192, 108).astype(np.float32); d = np.concatenate([[0], np.abs(np.diff(b, axis=0)).mean((1, 2))])
    z, n = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout.strip().split('/')  # Film mit 30 Bildern/s auf das 60er-Raster legen
    return np.repeat(d, max(1, round(FPS * int(n) / int(z))))

def abstand(bew, bild):
    """Bilder zwischen Sound-Beginn und dem nächsten Einsatz einer Bewegung (+ = Ton zu spät). None = keine klare Bewegung in der Nähe."""
    d = np.diff(np.convolve(bew, [.25, .5, .25], 'same'), prepend=0); a, e = max(0, bild - 14), min(len(bew), bild + 15); f = d[a:e]; grenze = max(.05, .35 * f.max()) if len(f) else 1
    ein = [a + i for i in range(len(f)) if f[i] >= grenze and (i == 0 or f[i - 1] < grenze)]
    return min((bild - x for x in ein), key=abs) if ein and f.max() > .08 else None

def film(p):
    name = os.path.splitext(os.path.basename(p))[0]; o = f'{ZIEL}/{name}'; os.makedirs(o, exist_ok=True); x, sr = lade(p); m = x.mean(0); lufs, tp, lra = ffmpeg_laut(p)
    liste = f'out/ton/{name}.json'; info = json.load(open(liste)) if os.path.exists(liste) else {'effekte': []}; mu = m
    if info.get('musik'): mx, ms = sf.read(info['musik'], always_2d=True); mu = mx.mean(1).astype(np.float32)
    mw = musik(mu, sr); ms_ = klang(x, sr); erg = {'film': name, 'mix': {'lufs': lufs, 'spitze_dbtp': tp, 'lra': lra, 'schaerfe': ms_['schaerfe'], 'dauer_s': round(len(m) / sr, 2)}, 'musik': mw, 'effekte': []}; z = []
    if abs(lufs - G['lufs']) > G['lufs_tol']: z.append(('Mix', '–', f'{lufs} LUFS', 'Lautheit daneben', f"auf {G['lufs']} LUFS bringen"))
    if tp > G['spitze']: z.append(('Mix', '–', f'{tp} dBTP', 'Spitze zu hoch', 'Begrenzer auf −1,5 dB'))
    if ms_['schaerfe'] > G['schaerfe_musik']: z.append(('Mix', '–', f"{ms_['schaerfe'] * 100:.0f} %", 'viel Energie 3–9 kHz', 'Höhen zurücknehmen'))
    if info.get('bpm') and min(abs(mw['bpm'] * k - info['bpm']) for k in (.5, 1, 2)) > G['bpm_tol']: z.append(('Musik', '–', f"{mw['bpm']} BPM", f"geplant {info['bpm']}", 'Schläge nachsehen (Messung kann irren)'))
    # Naht der Schleife: letzter gegen ersten Moment
    n = int(sr * .01); naht = float(np.abs(x[:, 0] - x[:, -1]).max()); erg['mix']['naht_db'] = round(db(naht), 1)
    if naht > .06: z.append(('Schleife', '0 s', f'{db(naht):.0f} dB', 'Sprung vom Ende zum Anfang', 'Ausklang in den Anfang legen'))
    bew = bewegung(p) if not p.endswith('.wav') else None
    for e in info['effekte']:
        ex, es = sf.read(e['datei'], always_2d=True); r = klang(ex.T.astype(np.float32), es); r.update(name=e['name'], bild=e['bild'], zeit_s=round(e['bild'] / FPS, 2)); pr = maengel(r); a = int(e['bild'] / FPS * sr); b = a + max(1, int(r['dauer_ms'] / 1000 * sr))
        um = mu[a:b]; r['ueber_musik_db'] = round(r['rms_db'] - db(np.sqrt((um ** 2).mean()) if len(um) else 1e-7), 1)
        if r['ton'] and r['ton'] not in mw['tonart']['leiter']: pr.append((f"Ton {r['ton']} passt nicht zu {mw['tonart']['name']}", 'auf einen Ton der Leiter stimmen'))
        if bew is not None:
            r['versatz_bilder'] = abstand(bew, e['bild'] + round(r['beginn_ms'] / 1000 * FPS))
            if r['versatz_bilder'] is None: pr.append(('keine deutliche Bewegung im Bild dazu', 'Sound streichen oder selbst nachsehen'))
            elif abs(r['versatz_bilder']) > G['bilder']: pr.append((f"{abs(r['versatz_bilder'])} Bilder {'nach' if r['versatz_bilder'] > 0 else 'vor'} der Bewegung", f"auf Bild {e['bild'] - r['versatz_bilder']} legen"))
        erg['effekte'].append(r); w = f"{r['spitze_db']} dB, {r['dauer_ms']} ms, Anschlag {r['anschlag_ms']} ms, scharf {r['schaerfe'] * 100:.0f} %, Versatz {r.get('versatz_bilder')}"
        z += [(e['name'], f"{r['zeit_s']} s", w, a_, b_) for a_, b_ in pr] or [(e['name'], f"{r['zeit_s']} s", w, 'kein messbarer Fehler', '–')]
    if not any(q[0] in ('Mix', 'Musik') for q in z): z.insert(0, ('Mix', '–', f"{lufs} LUFS, {tp} dBTP, scharf {ms_['schaerfe'] * 100:.0f} %", 'kein messbarer Fehler', '–'))
    json.dump(erg, open(f'{o}/werte.json', 'w'), ensure_ascii=False, indent=1); bildchen(m, sr, info['effekte'], bew, f'{o}/spektrum.png', name)
    t = f"# Ton-Prüfung {name}\nMusik: {mw['bpm']} BPM, {mw['takt']}, {mw['tonart']['name']} (nächstbeste {mw['tonart']['zweite']}, Abstand {mw['tonart']['sicher']})\n\n| Sound | Zeit | Messwert | Problem | Vorschlag |\n|---|---|---|---|---|\n" + '\n'.join('| ' + ' | '.join(map(str, q)) + ' |' for q in z) + '\n\nNicht messbar: ob die Musik gefällt, ob ein Klang teuer wirkt, ob die Stimmung passt. Das entscheidet ein Mensch mit Kopfhörern.\n'
    open(f'{o}/tabelle.md', 'w').write(t); print(t); return erg

def bildchen(m, sr, eff, bew, ziel, name):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    f, ax = plt.subplots(2, 1, figsize=(16, 8), sharex=True, gridspec_kw={'height_ratios': [4, 1]}); S = librosa.amplitude_to_db(np.abs(librosa.stft(m, n_fft=2048, hop_length=480)), ref=np.max); t = np.arange(S.shape[1]) * 480 / sr
    ax[0].pcolormesh(t, librosa.fft_frequencies(sr=sr, n_fft=2048), S, vmin=-80, vmax=0, cmap='magma', shading='auto'); ax[0].set_yscale('symlog', linthresh=200); ax[0].set_ylim(30, 16000); ax[0].axhspan(3000, 9000, color='w', alpha=.06); ax[0].set_ylabel('Hz (heller Streifen: 3–9 kHz)'); ax[0].set_title(name)
    for i, e in enumerate(eff): ax[0].axvline(e['bild'] / FPS, color='c', lw=1); ax[0].text(e['bild'] / FPS + .03, 11000 - i % 3 * 3000, e['name'], color='c', fontsize=9)
    if bew is not None: ax[1].plot(np.arange(len(bew)) / FPS, bew, 'k', lw=.8); [ax[1].axvline(e['bild'] / FPS, color='c', lw=1) for e in eff]
    ax[1].set_ylabel('Bewegung im Bild'); ax[1].set_xlabel('Sekunden'); f.tight_layout(); f.savefig(ziel, dpi=90); plt.close(f)

ROLLEN = {'glocke': ('gentle warm notification chime', 'annoying shrill notification beep'), 'klick': ('soft warm wooden click, high quality', 'harsh cheap digital beep'), 'pop': ('soft round bubble pop, warm, high quality', 'thin cheap plastic click, distorted'), 'whoosh': ('gentle airy soft whoosh, cinematic, smooth', 'loud harsh white noise burst, hiss'), 'schlag': ('deep warm soft bass thump, cinematic', 'distorted clipped cheap kick'), 'musik': ('warm elegant minimal background music, professional production', 'cheap annoying ringtone, midi music')}
def rollen(ordner):
    os.environ.setdefault('HF_HUB_DISABLE_XET', '1')  # normaler Download über cas-bridge.xethub.hf.co
    try:
        import torch; from transformers import ClapModel, ClapProcessor
        q = os.environ.get('CLAP_MODELL', 'laion/clap-htsat-unfused'); mo = ClapModel.from_pretrained(q).eval(); pr = ClapProcessor.from_pretrained(q)
    except Exception as e: sys.exit(f'CLAP nicht verfügbar ({type(e).__name__}): pip install torch transformers, dazu muss huggingface.co in der Umgebung erlaubt sein (Modell rund 600 MB). Ohne CLAP keine Aussage, ob ein Klang zur Rolle passt.')
    for rolle in sorted(os.listdir(ordner)):
        if rolle not in ROLLEN: continue
        w = []
        for d in sorted(os.listdir(f'{ordner}/{rolle}')):
            x, sr = lade(f'{ordner}/{rolle}/{d}'); y = librosa.resample(x.mean(0), orig_sr=sr, target_sr=48000)
            try: i = pr(text=list(ROLLEN[rolle]), audio=y, sampling_rate=48000, return_tensors='pt', padding=True)
            except (TypeError, ValueError): i = pr(text=list(ROLLEN[rolle]), audios=y, sampling_rate=48000, return_tensors='pt', padding=True)
            with torch.no_grad(): s = mo(**i).logits_per_audio[0].softmax(-1)[0].item()
            w.append((s, d, [a for a, _ in maengel(klang(x, sr)) if not (rolle == 'musik' and 'Knacken am' in a)]))
        w.sort(reverse=True); print(f'\n{rolle}: gut = „{ROLLEN[rolle][0]}“, schlecht = „{ROLLEN[rolle][1]}“'); [print(f'  {i + 1}. {d}  {s:.2f}  {", ".join(p) or "keine Messfehler"}') for i, (s, d, p) in enumerate(w[:3])]

FRAGE = 'Beschreibe jeden Sound mit Zeitpunkt. Welche wirken schrill, billig, unpassend oder störend? Passt der Klang zur Bewegung? Nenne die 3 schwächsten Stellen.'
def zuhoerer(p):
    for d in ('.env', '../../.env', '../../.env.local'):
        if os.path.exists(d): [os.environ.setdefault(*z.strip().split('=', 1)) for z in open(d) if '=' in z and not z.startswith('#')]
    k = os.environ.get('GEMINI_API_KEY')
    if not k: sys.exit('Kein GEMINI_API_KEY in .env. Dieser Schritt entfällt.')
    if '--kosten-ok' not in sys.argv: sys.exit('Erst die Gründer fragen und ungefähre Kosten nennen, dann mit --kosten-ok starten.')
    k = k.strip('"\''); o = f'{ZIEL}/{os.path.splitext(os.path.basename(p))[0]}'; os.makedirs(o, exist_ok=True); kl = f'{o}/klein.mp4'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-vf', 'scale=360:-2,fps=30', '-crf', '28', '-c:a', 'aac', '-b:a', '192k', kl], check=True)
    b = {'contents': [{'parts': [{'inline_data': {'mime_type': 'video/mp4', 'data': base64.b64encode(open(kl, 'rb').read()).decode()}}, {'text': FRAGE}]}]}
    for i in (1, 2):
        r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{os.environ.get('KI_MODELL', 'gemini-flash-latest')}:generateContent", json.dumps(b).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': k}); a = json.load(urllib.request.urlopen(r, timeout=180)); t = a['candidates'][0]['content']['parts'][0]['text']; open(f'{o}/zuhoerer-{i}.md', 'w').write(t); print(f'--- Durchgang {i} ---\n{t}\n')
    print('Nur Kritik ernst nehmen, die in beiden Durchgängen vorkommt.')

def selbsttest():
    sr = 48000; t = np.arange(int(.3 * sr)) / sr; h = np.minimum(1, t / .004) * np.exp(-t * 18); rng = np.random.default_rng(1); aus = lambda y: np.concatenate([y[:-960], y[-960:] * np.linspace(1, 0, 960)]); s = lambda y: klang(np.stack([y, y]).astype(np.float32), sr); w = lambda y: ' '.join(a for a, _ in maengel(s(y)))
    gut = aus(.4 * np.sin(2 * np.pi * 349.2 * t) * h); prf = {'weicher Ton: kein Befund': w(gut) == '', 'Tonhöhe F erkannt': s(gut)['ton'] == 'F', 'schriller Piep erkannt': 'schrill' in w(aus(.4 * np.sin(2 * np.pi * 5000 * t) * h)), 'Rauschen erkannt': 'rauscht' in w(aus(.2 * rng.standard_normal(len(t)) * h)), 'Knacken am Anfang erkannt': 'Anfang' in w(aus(.4 * np.cos(2 * np.pi * 300 * t) * np.exp(-t * 18))), 'Knacken am Ende erkannt': 'Ende' in w(.4 * np.sin(2 * np.pi * 300 * t + .7) * np.minimum(1, t / .004))}
    b = np.zeros(200); b[100:110] = 5; prf['Versatz 0'] = abstand(b, 100) in (0, 1); prf['Versatz 5 Bilder zu spät'] = abstand(b, 105) in (5, 6); prf['keine Bewegung'] = abstand(b, 30) is None
    t2 = np.arange(12 * sr) / sr; mu = sum(np.sin(2 * np.pi * f * t2) for f in (174.6, 220, 261.6, 349.2)) * .1; [mu.__setitem__(slice(i, i + 4000), mu[i:i + 4000] + np.sin(2 * np.pi * 60 * t2[:4000]) * np.exp(-t2[:4000] * 40)) for i in range(0, len(mu) - 4000, sr // 2)]; q = musik(mu.astype(np.float32), sr); prf[f"120 BPM ({q['bpm']})"] = min(abs(q['bpm'] * k - 120) for k in (.5, 1, 2)) < 2; prf[f"Tonart F-Dur ({q['tonart']['name']})"] = q['tonart']['name'] == 'F-Dur'
    [print('ok    ' if v else 'FEHLER', k) for k, v in prf.items()]; sys.exit(0 if all(prf.values()) else 1)

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    b, r = sys.argv[1], [a for a in sys.argv[2:] if not a.startswith('--')]
    if b == 'film': [film(p) for p in r]
    elif b == 'klang':
        for p in r: k = klang(*lade(p)); print(os.path.basename(p), json.dumps(k, ensure_ascii=False)); [print('   Problem:', a, '→', v) for a, v in maengel(k)]
    elif b == 'rollen': rollen(r[0])
    elif b == 'zuhoerer': zuhoerer(r[0])
    elif b == 'selbsttest': selbsttest()
    else: sys.exit(__doc__)
