#!/usr/bin/env python3
"""Turn Tom's original photos into web-ready album images.

Usage:
    python3 tools/prepare_photos.py selection.json

selection.json lists the chosen photos in album order. Photos with the same
"job" share scrapbook pages, and the job name heads its first page:

    {
      "source": "/path/to/originals",
      "photos": [
        {"file": "IMG_1234.jpg", "title": "Drawing room",
         "place": "Georgian townhouse", "alt": "Deep green panelled drawing room",
         "job": "Georgian townhouse", "kind": "Residential"}
      ]
    }

For each photo it fixes the rotation from the camera, strips location and
camera data, and writes a large image (2000px long edge) and a thumbnail
(600px) to assets/album/large/ and assets/album/thumb/. It then rewrites
assets/album/photos.js so the album and contents grid use them.

Needs Pillow. iPhone HEIC files also need pillow-heif (pip install pillow-heif).
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

try:  # optional HEIC support
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "album"
LARGE, THUMB = 2000, 600


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:40] or "photo"


def save(img, path, edge, quality):
    im = img.copy()
    im.thumbnail((edge, edge), Image.LANCZOS)
    im.save(path, "JPEG", quality=quality, optimize=True, progressive=True)
    return im.size


def main(selection_path):
    sel = json.loads(Path(selection_path).read_text())
    src = Path(sel["source"])
    (OUT / "large").mkdir(parents=True, exist_ok=True)
    (OUT / "thumb").mkdir(parents=True, exist_ok=True)
    entries = []
    for n, p in enumerate(sel["photos"], 1):
        img = ImageOps.exif_transpose(Image.open(src / p["file"])).convert("RGB")
        name = f"{n:02d}-{slug(p['title'])}.jpg"
        w, h = save(img, OUT / "large" / name, LARGE, 82)
        save(img, OUT / "thumb" / name, THUMB, 78)
        entries.append({
            "src": f"assets/album/large/{name}",
            "thumb": f"assets/album/thumb/{name}",
            "w": w, "h": h,
            "title": p["title"],
            "place": p.get("place", ""),
            "alt": p.get("alt", p["title"]),
            "job": p.get("job", ""),
            "kind": p.get("kind", ""),
        })
        print(f"{name}  {w}x{h}")
    body = ",\n".join("  " + json.dumps(e, ensure_ascii=False) for e in entries)
    (OUT / "photos.js").write_text(
        "/* The album's photographs, in order. Written by tools/prepare_photos.py. */\n"
        f"window.TG_ALBUM = [\n{body}\n];\n"
    )
    print(f"Wrote {len(entries)} photos to assets/album/photos.js")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
