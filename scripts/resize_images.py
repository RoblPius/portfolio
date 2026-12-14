"""Resize Spurgeon's 'Portfolio stuff' into web images.

Usage: python -I process.py <src dir> <out dir> <manifest.json>
Each folder becomes a project slug; files become NN.jpg (full, 2400px, quality 90) and NN-t.jpg (thumb, 800px, quality 85).
Images with real transparency (logos) are kept as PNG on a transparent background.
"""
import json, os, re, sys, hashlib
from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None
src, out, manifest_path = sys.argv[1], sys.argv[2], sys.argv[3]

FOLDERS = {
    "ALPHA SOX": "alpha-sox",
    "ARTWORK": "artwork",
    "AVIRA": "avira",
    "BACKTRACK": "backtrack",
    "BRANDING": "branding",
    "CAMP BREW COFFEE": "camp-brew",
    "GRAPHINK - our company": "graphink",
    "HOLO": "holo",
    "LOGOS": "logos",
    "MOVIE": "movie-posters",
    "PERSONAL EDITS- POSTERS": "personal-posters",
    "T SHIRT": "tshirts",
    ".": "extras",
}
EXTS = {".jpg", ".jpeg", ".png"}


def has_alpha(im):
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        a = im.convert("RGBA").getchannel("A")
        lo, _ = a.getextrema()
        return lo < 250
    return False


def save(im, path_base, max_side, alpha, quality):
    im = im.copy()
    im.thumbnail((max_side, max_side), Image.LANCZOS)
    if alpha:
        p = path_base + ".png"
        im.convert("RGBA").save(p, optimize=True)
    else:
        p = path_base + ".jpg"
        im.convert("RGB").save(p, quality=quality, subsampling=0 if quality >= 90 else 2, optimize=True, progressive=True)
    return os.path.basename(p), im.size


manifest = {}
seen = set()
for folder, slug in FOLDERS.items():
    d = os.path.join(src, folder)
    files = sorted(f for f in os.listdir(d) if os.path.splitext(f)[1].lower() in EXTS and os.path.isfile(os.path.join(d, f)))
    os.makedirs(os.path.join(out, slug), exist_ok=True)
    items = []
    for f in files:
        full = os.path.join(d, f)
        h = hashlib.md5(open(full, "rb").read()).hexdigest()
        if h in seen:
            continue  # same file in two folders
        seen.add(h)
        try:
            im = ImageOps.exif_transpose(Image.open(full))
        except Exception as e:
            print("skip", full, e)
            continue
        alpha = has_alpha(im)
        n = f"{len(items) + 1:02d}"
        base = os.path.join(out, slug, n)
        name, size = save(im, base, 2400, alpha, 90)
        tname, _ = save(im, base + "-t", 800, alpha, 85)
        items.append({"file": name, "thumb": tname, "w": size[0], "h": size[1], "alpha": alpha, "source": f})
        print(slug, n, ascii(f), size, "png" if alpha else "jpg")
    manifest[slug] = items

with open(manifest_path, "w", encoding="utf-8") as fh:
    json.dump(manifest, fh, indent=1)
