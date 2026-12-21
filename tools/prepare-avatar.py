"""
Build assets/me.png — the cartoon portrait used in the About section.

Run from anywhere:  python tools/prepare-avatar.py
Requires:           pip install pillow numpy scipy

The source (me.jpeg, kept in the repo root and NOT published) is a JPEG, so the
"transparent" checkerboard is baked into the pixels. This script:
  1. finds the real background (near-neutral + light, connected to the border),
  2. keys it out into a genuine alpha channel, stepping just inside the black
     outline so the edge lands on ink rather than on JPEG ringing,
  3. remaps the flat-shaded colours onto the site palette, keeping each tone's
     luminance so the drawing's contrast survives — the eye whites stay white
     and the iris stays dark,
  4. crops a square sized to the subject's furthest point, so the face is
     guaranteed to sit inside the circular CSS frame.
"""

import os
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "me.jpeg"
DST = ROOT / "assets" / "me.png"
OUT_SIZE = 512

# --- 1. background -------------------------------------------------------
im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.float32)
h, w = a.shape[:2]

chroma = a.max(axis=2) - a.min(axis=2)
bg_like = (chroma < 22) & (a.mean(axis=2) > 190)

# Only background that reaches the image border counts. That keeps the whites of
# the eyes (enclosed by the black lens frames) opaque.
labels, count = ndimage.label(bg_like)
border = set(labels[0, :]) | set(labels[-1, :]) | set(labels[:, 0]) | set(labels[:, -1])
border.discard(0)
background = np.isin(labels, list(border))
print(f"background: {background.mean() * 100:.1f}%  ({count} components, {len(border)} touching border)")

subject = ~background
# Keep only the head itself: a stray speck left by the JPEG would otherwise
# inflate the crop radius and shrink the face inside the round frame.
head_labels, head_count = ndimage.label(subject)
sizes = np.bincount(head_labels.ravel())
sizes[0] = 0
subject = head_labels == sizes.argmax()
print(f"subject components: {head_count}, largest {sizes.max()} px ({sizes.max() / (h * w) * 100:.1f}%)")

# Step just inside the black outline: the anti-aliased rim is a light halo that
# JPEG ringing left behind, and we do not want it in the artwork.
subject = ndimage.binary_erosion(subject, iterations=2)

alpha = Image.fromarray((subject * 255).astype(np.uint8), "L")
alpha = alpha.filter(ImageFilter.GaussianBlur(1.0))

# --- 2. recolour onto the site palette -----------------------------------
# Sources are the real colour clusters of the artwork; targets are the site
# palette. Each target keeps roughly the luminance of the tone it replaces.
SRC_ANCHORS = np.array(
    [
        [13, 12, 9],      # ink: outlines, pupils, glasses frame
        [111, 85, 27],    # hair and moustache (olive)
        [71, 54, 20],     # hair shadow
        [222, 198, 165],  # skin light
        [208, 185, 157],  # skin shade
        [176, 162, 144],  # skin deep shade
        [66, 58, 47],     # iris, eyelids and brows (dark warm)
        [105, 94, 77],    # iris mid
        [130, 118, 96],   # iris light
        [232, 232, 224],  # eye highlight
        [225, 224, 216],  # eye white
        [182, 183, 177],  # eye white, shaded
        [149, 144, 138],  # eye white, deep shade
    ],
    dtype=np.float32,
)
DST_ANCHORS = np.array(
    [
        [20, 23, 31],     # near-black, matching the page ink
        [154, 106, 57],   # warm brown hair
        [109, 76, 42],    # hair shadow
        [238, 206, 177],  # warmer peach skin
        [221, 187, 155],  # skin shade
        [201, 169, 136],  # skin deep shade
        [66, 50, 36],     # iris / lid, kept dark
        [107, 85, 64],    # iris mid
        [138, 112, 82],   # iris light
        [242, 243, 238],  # eye highlight
        [226, 227, 220],  # eye white
        [188, 190, 183],  # eye white, shaded
        [150, 146, 139],  # eye white, deep shade
    ],
    dtype=np.float32,
)

num = np.zeros_like(a)
den = np.zeros(a.shape[:2], dtype=np.float32)
for src, dst in zip(SRC_ANCHORS, DST_ANCHORS):
    weight = 1.0 / (np.linalg.norm(a - src, axis=2) ** 4 + 1e-6)
    num += weight[..., None] * dst
    den += weight

out = np.clip(num / den[..., None], 0, 255).astype(np.uint8)

# --- 3. square crop that fits the round frame ----------------------------
ys, xs = np.nonzero(subject)
cx, cy = (xs.min() + xs.max()) / 2.0, (ys.min() + ys.max()) / 2.0
max_r = float(np.sqrt((xs - cx) ** 2 + (ys - cy) ** 2).max())
# The CSS frame is a circle, so size the square by the subject's furthest point:
# nothing can be clipped, and 1.15 leaves the face inside the ring rather than
# pressed against it.
side = int(round(max_r * 2 * 1.15))
print(f"subject bbox {xs.min()},{ys.min()} -> {xs.max()},{ys.max()}  centre {cx:.0f},{cy:.0f}  r={max_r:.0f}  side={side}")

left, top = int(round(cx - side / 2.0)), int(round(cy - side / 2.0))
canvas = Image.new("RGB", (side, side), (255, 255, 255))
canvas.paste(Image.fromarray(out, "RGB"), (-left, -top))

canvas_alpha = Image.new("L", (side, side), 0)
canvas_alpha.paste(alpha, (-left, -top))

result = canvas.convert("RGBA")
result.putalpha(canvas_alpha)
result = result.resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS)

os.makedirs(DST.parent, exist_ok=True)
result.save(DST, optimize=True)

# --- report --------------------------------------------------------------
rgba = np.asarray(result)
opaque = rgba[rgba[..., 3] > 200][:, :3]
q = Image.fromarray(opaque.reshape(-1, 1, 3), "RGB").quantize(colors=6, method=Image.Quantize.FASTOCTREE)
pal = np.array(q.getpalette()[:18]).reshape(6, 3)
counts = np.bincount(np.asarray(q).ravel(), minlength=6)
print("\nresulting colours:")
for i in np.argsort(-counts):
    r, g, b = pal[i]
    print(f"  #{r:02x}{g:02x}{b:02x}  {counts[i] / counts.sum() * 100:5.1f}%")
print(f"\nwrote {DST} ({DST.stat().st_size / 1024:.0f} KB, {OUT_SIZE}x{OUT_SIZE})")
