"""Kontaktbogen aus Standbildern: python3 scripts/sheet.py <ordner> <ausgabe.jpg> [spalten] [breite]"""
import sys, glob, os
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
w = int(sys.argv[4]) if len(sys.argv) > 4 else 300
files = sorted(f for f in glob.glob(os.path.join(src, 'f*.png')))
tiles = []
for f in files:
    im = Image.open(f).convert('RGB')
    h = round(im.height * w / im.width)
    im = im.resize((w, h), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    label = os.path.basename(f)[1:-4]
    d.rectangle([0, 0, 12 + 9 * len(label), 22], fill=(20, 20, 22))
    d.text((6, 4), label, fill=(244, 245, 247))
    tiles.append(im)
rows = -(-len(tiles) // cols)
h = tiles[0].height
sheet = Image.new('RGB', (cols * w + (cols + 1) * 6, rows * h + (rows + 1) * 6), (110, 110, 115))
for i, t in enumerate(tiles):
    sheet.paste(t, (6 + (i % cols) * (w + 6), 6 + (i // cols) * (h + 6)))
sheet.save(out, quality=88)
print(out, sheet.size, len(tiles))
