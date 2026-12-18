"""Viral-Reel-Bauer: schnelle Schnitte, Punch-ins, Blitz, Wackler, Soundeffekte,
gestaffelte Stimme mit Pausen, Untertitel mit Schlüsselwort-Box, Musik mit Ducking.
Aufruf: python3 reel2.py plan.json"""
import subprocess, json, sys, os
FPS = 30
W, H = 1080, 1920
css = '''@font-face{font-family:S;src:url(instrument-serif.woff2)}@font-face{font-family:SI;src:url(instrument-serif-italic.woff2)}@font-face{font-family:G;src:url(geist-latin.woff2)}
*{margin:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:transparent;overflow:hidden}
.cap{position:absolute;left:60px;right:60px;top:var(--y,1020px);text-align:center;color:#fff;font:800 96px/1.12 G;letter-spacing:-2px;
 text-shadow:0 0 3px #000,0 0 3px #000,0 6px 30px rgba(0,0,0,.6)}
.cap b{display:inline-block;background:#fff;color:#111;padding:2px 22px 10px;border-radius:18px;transform:rotate(-2deg);text-shadow:none;margin:6px 0}
.cap.xl{font-size:150px;letter-spacing:-4px}
.cap em{font:400 120px/1 SI;letter-spacing:-1px}
.sub{position:absolute;left:0;right:0;top:calc(var(--y,1020px) + 230px);text-align:center;color:#fff;font:600 50px G;text-shadow:0 0 3px #000,0 4px 20px rgba(0,0,0,.6)}
.price{position:absolute;left:0;right:0;top:640px;text-align:center;color:#fff;text-shadow:0 0 4px #000,0 10px 50px rgba(0,0,0,.6)}
.price .a{font:700 58px G}.price .p{font:400 330px/1 SI;letter-spacing:-8px}.price .c{font:700 58px G}
.price .c b{background:#fff;color:#111;padding:6px 24px 12px;border-radius:18px;display:inline-block;margin-top:24px}
.hud{position:absolute;left:0;right:0;top:120px;display:flex;justify-content:center;color:#fff;font:600 40px G;gap:10px;align-items:center;text-shadow:0 1px 8px rgba(0,0,0,.6)}
.hud i{width:34px;height:34px;border-radius:9px;background:#fff;position:relative;display:inline-block}.hud i:after{content:"";position:absolute;inset:10px;border:4px solid #141414;border-radius:50%}
.ai{position:absolute;left:0;right:0;bottom:120px;text-align:center;color:#fff;font:500 26px G;opacity:.8;text-shadow:0 1px 6px rgba(0,0,0,.8)}
.tag{position:absolute;left:60px;top:230px;background:rgba(0,0,0,.55);color:#fff;font:600 34px G;padding:10px 22px;border-radius:30px}
.tag.w{background:#fff;color:#111}
'''

def html(name, body):
    open(f'f/{name}.html', 'w').write(f'<!doctype html><meta charset=utf-8><style>{css}</style>{body}')

def run(cmd):
    subprocess.run(cmd, check=True)

def shot_seg(i, s, out):
    d = s['end'] - s['start']; n = round(d * FPS)
    z0, z1 = s.get('z', [1.0, 1.1]); cx, cy = s.get('c', [0.5, 0.5])
    if s['src'].endswith('.mp4'):
        sp = s.get('speed', 1.0); ss = s.get('from', 0)
        vf = (f"trim=start={ss},setpts=(PTS-STARTPTS)/{sp},fps={FPS},scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,"
              f"zoompan=z='{z0}+({z1}-{z0})*on/{n}':x='(iw-iw/zoom)*{cx}':y='(ih-ih/zoom)*{cy}':d=1:s={W}x{H}:fps={FPS},trim=duration={d},setsar=1")
        run(['ffmpeg', '-y', '-v', 'error', '-i', s['src'], '-vf', vf, '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', out])
    else:
        vf = (f"scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,"
              f"zoompan=z='{z0}+({z1}-{z0})*on/{n}':x='(iw-iw/zoom)*{cx}':y='(ih-ih/zoom)*{cy}':d={n}:s={W}x{H}:fps={FPS},setsar=1")
        if s.get('dark'):
            vf += ",gblur=sigma=22,eq=brightness=-0.22:saturation=0.8"
        run(['ffmpeg', '-y', '-v', 'error', '-i', s['src'], '-vf', vf, '-frames:v', str(n), '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', out])

def build(p):
    name = p['name']; total = p['total']; os.makedirs('seg', exist_ok=True)
    # 1) Einstellungen
    segs = []
    for i, s in enumerate(p['shots']):
        out = f'seg/{name}-{i}.mp4'; shot_seg(i, s, out); segs.append(out)
    open(f'seg/{name}.txt', 'w').write(''.join(f"file '{os.path.basename(x)}'\n" for x in segs))
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'seg/{name}.txt', '-c', 'copy', f'seg/{name}-base.mp4'])
    # 2) Overlays
    ov = []
    html(f'{name}-hud', p.get('hud', '<div class=ai>Beispiel · mit KI erstellt</div>'))
    shots = [f'{name}-hud']
    for k, c in enumerate(p['caps']):
        n = f'{name}-c{k}'; html(n, c['html']); shots.append(n); ov.append((n, c['a'], c['b'], c.get('anim', 'up')))
    run(['node', 'shot2.js'] + shots)
    inputs = ['-i', f'seg/{name}-base.mp4', '-loop', '1', '-t', str(total), '-i', f'f/{name}-hud.png']
    for n, a, b, _ in ov:
        inputs += ['-loop', '1', '-t', str(total), '-i', f'f/{n}.png']
    fc = []
    # Wackler (Boom) und Blitz
    shake = '+'.join(f"if(between(t,{t},{t+0.35}),18*sin(t*95)*(1-(t-{t})/0.35),0)" for t in p.get('shakes', [])) or '0'
    fc.append(f"[0:v]scale=1120:1992,crop={W}:{H}:x='20+{shake}':y='36+({shake})*0.6'[v0]")
    cur = 'v0'
    for j, t in enumerate(p.get('flashes', [])):
        fc.append(f"[{cur}]eq=brightness='if(between(t,{t},{t+0.18}),0.9*(1-(t-{t})/0.18),0)':eval=frame[fl{j}]"); cur = f'fl{j}'
    fc.append(f"[{cur}][1:v]overlay=0:0[h]"); cur = 'h'
    for k, (n, a, b, anim) in enumerate(ov):
        fin = '' if (anim == 'none' or a == 0) else f"fade=t=in:st={a}:d=0.09:alpha=1,"
        src = f"[{2+k}:v]format=rgba,{fin}fade=t=out:st={b-0.06}:d=0.06:alpha=1[o{k}]"
        fc.append(src)
        y = f"'60*max(0,1-(t-{a})/0.13)'" if anim == 'up' else '0'
        fc.append(f"[{cur}][o{k}]overlay=x=0:y={y}:enable='between(t,{a},{b})'[c{k}]"); cur = f'c{k}'
    # 3) Ton: Stimme in Stücken, Effekte, Musik mit Ducking
    ai = 2 + len(ov); ain = []
    tempo = p.get('tempo', 1.0)
    for k, v in enumerate(p['vo']):
        inputs += ['-i', p['vo_file']]
        fc.append(f"[{ai}:a]atrim={v['a']}:{v['b']},asetpts=PTS-STARTPTS,atempo={tempo},volume=1.7,adelay={int(v['at']*1000)}:all=1[vo{k}]")
        ain.append(f'vo{k}'); ai += 1
    fc.append(f"{''.join('['+x+']' for x in ain)}amix=inputs={len(ain)}:normalize=0[vox]")
    fc.append("[vox]asplit=2[vo1][vo2]")
    sf = []
    for k, (snd, t, vol) in enumerate(p.get('sfx', [])):
        inputs += ['-i', f'sfx/{snd}.wav']
        fc.append(f"[{ai}:a]volume={vol},adelay={int(t*1000)}:all=1[s{k}]"); sf.append(f's{k}'); ai += 1
    inputs += ['-stream_loop', '-1', '-i', 'music.mp3']
    fc.append(f"[{ai}:a]atrim=0:{total},volume={p.get('music', 0.35)},afade=t=in:d=0.3,afade=t=out:st={total-1.0}:d=1.0[mu0]")
    fc.append("[mu0][vo2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[mu]")
    fc.append(f"[vo1][mu]{''.join('['+x+']' for x in sf)}amix=inputs={2+len(sf)}:normalize=0,alimiter=limit=0.9,atrim=duration={total}[a]")
    run(['ffmpeg', '-y', '-v', 'error'] + inputs + ['-filter_complex', ';'.join(fc), '-map', f'[{cur}]', '-map', '[a]',
         '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'aac', '-b:a', '192k',
         '-movflags', '+faststart', '-t', str(total), f'seg/{name}-raw.mp4'])
    run(['ffmpeg', '-y', '-v', 'error', '-i', f'seg/{name}-raw.mp4', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000',
         '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', f'{name}.mp4'])

build(json.load(open(sys.argv[1])))
