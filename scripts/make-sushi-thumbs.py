"""
Derives the 6 transparent sushi-thumb sprites used by the scroll indicator
directly from the existing seg_engine segmentation document
(src/content/nigiri-row.seg.json) — the polygons are the same ones already
authored/verified for the hover-glow feature, not a new hand trace. This is
a one-off build script, not part of the app runtime.
"""

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SEG_PATH = ROOT / "src" / "content" / "nigiri-row.seg.json"
OUT_DIR = ROOT / "public" / "client-content" / "sushi-thumbs"
PADDING = 18
FEATHER = 2.5
MAX_DIM = 320

doc = json.loads(SEG_PATH.read_text())
image_path = ROOT / "public" / doc["image"]["src"].lstrip("/")
source = Image.open(image_path).convert("RGBA")
img_w, img_h = source.size

OUT_DIR.mkdir(parents=True, exist_ok=True)

for obj in doc["objects"]:
    points = [(p["x"], p["y"]) for p in obj["geometry"]["points"]]
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]
    x0 = max(0, int(min(xs)) - PADDING)
    y0 = max(0, int(min(ys)) - PADDING)
    x1 = min(img_w, int(max(xs)) + PADDING)
    y1 = min(img_h, int(max(ys)) + PADDING)

    # Full-image mask so the polygon math lines up with the source pixels
    # exactly, then crop the mask + image together.
    mask = Image.new("L", (img_w, img_h), 0)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(FEATHER))

    piece = source.crop((x0, y0, x1, y1))
    piece_mask = mask.crop((x0, y0, x1, y1))
    piece.putalpha(piece_mask)

    piece.thumbnail((MAX_DIM, MAX_DIM), Image.LANCZOS)

    out_path = OUT_DIR / f"{obj['id']}.png"
    piece.save(out_path)
    print(f"{obj['id']}: {piece.size} -> {out_path.relative_to(ROOT)}")
