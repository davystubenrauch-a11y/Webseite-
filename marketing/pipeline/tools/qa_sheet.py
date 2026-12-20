#!/usr/bin/env python3
"""QA-Blatt nach MASTER-PROMPT §9.5: 4 Prüfbilder mit Safe-Zone-Overlay + Titelbild im 3:4- und 1:1-Zuschnitt.

Aufruf: python3 qa_sheet.py <video.mp4> <cover.png> <qa_sheet.png> <t_frame0> <t_problem> <t_payoff> <t_outro>
Zeiten in Sekunden (Videozeit). Zonen aus ../config.json (STRICT).
"""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

video, cover, out, *times = sys.argv[1:]
cfg = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'config.json')))
z = cfg['safe_zones']['STRICT']; g = cfg['cover_grid']
T, B, L, R = z['top_free_below'], z['bottom_free_above'], z['left_free_below'], z['right_free_above']
tx, ty = z['tiktok_buttons']['x'], z['tiktok_buttons']['y']
labels = ['Frame 0', 'Problem', 'Payoff', 'Outro']

def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

def grab(t):
    f = tempfile.mktemp(suffix='.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', video, '-frames:v', '1', f], check=True)
    return Image.open(f).convert('RGBA')

def overlay(im):
    o = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(o)
    red = (255, 40, 40, 70)
    d.rectangle([0, 0, 1080, T], fill=red); d.rectangle([0, B, 1080, 1920], fill=red)
    d.rectangle([0, T, L, B], fill=red); d.rectangle([R, T, 1080, B], fill=red)
    d.rectangle([tx[0], ty[0], min(tx[1], R), min(ty[1], B)], fill=(255, 150, 0, 90))
    d.rectangle([L, T, R, B], outline=(255, 255, 255, 200), width=3)
    return Image.alpha_composite(im, o)

S = 0.5; w, h = int(1080 * S), int(1920 * S); pad = 24; head = 56
cv = Image.open(cover).convert('RGBA')
c34 = cv.crop((0, g['3_4'][0], 1080, g['3_4'][1])); c11 = cv.crop((0, g['1_1'][0], 1080, g['1_1'][1]))
cw = int(1080 * S)
sheet = Image.new('RGB', (pad + 4 * (w + pad) + cw + pad, head + h + pad), (18, 19, 22))
d = ImageDraw.Draw(sheet); f = font(22)
for i, t in enumerate(times[:4]):
    x = pad + i * (w + pad)
    sheet.paste(overlay(grab(float(t))).resize((w, h)).convert('RGB'), (x, head))
    d.text((x, 16), f'{labels[i]} · {float(t):.2f} s', fill=(244, 245, 247), font=f)
x = pad + 4 * (w + pad)
a = c34.resize((cw, int(cw * c34.height / c34.width))).convert('RGB'); sheet.paste(a, (x, head))
d.text((x, 16), 'Titelbild 3:4 (Profilraster)', fill=(244, 245, 247), font=f)
y2 = head + a.height + 40
b = c11.resize((int(cw * 0.72), int(cw * 0.72))).convert('RGB'); sheet.paste(b, (x, y2))
d.text((x, y2 - 30), 'Titelbild 1:1 (Kern)', fill=(244, 245, 247), font=f)
d.text((pad, head + h + 2), 'Rot = gesperrt (STRICT: Text nur y 288–1248, x 120–888) · Orange = TikTok-Knöpfe · weißer Rahmen = Safe Zone', fill=(160, 160, 165), font=font(16))
sheet.save(out)
print('ok', out, sheet.size)
