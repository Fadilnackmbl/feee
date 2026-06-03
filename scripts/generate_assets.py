"""
Sky Dash — Asset Generator
Generates all Play Store + Expo assets from a single brand spec.

Outputs:
  /app/frontend/assets/images/icon.png            (1024x1024, app icon)
  /app/frontend/assets/images/adaptive-icon.png   (1024x1024, foreground only)
  /app/frontend/assets/images/splash-icon.png     (1024x1024, splash)
  /app/frontend/assets/images/favicon.png         (48x48)
  /app/store_assets/icon-512.png                  (512x512, Play Console)
  /app/store_assets/feature-graphic.png           (1024x500, Play Console)
"""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import random
import os
import math

# ---- Brand palette ----
BG_DARK   = (11, 20, 55)      # #0b1437
BG_MID    = (27, 42, 107)     # #1b2a6b
BG_LIGHT  = (58, 76, 177)     # #3a4cb1
GOLD      = (255, 209, 102)   # #ffd166
ORANGE    = (255, 146, 76)    # #ff924c
WHITE     = (255, 255, 255)

# ---- Helpers ----
def vertical_gradient(size, top, bottom):
    """Smooth vertical gradient image."""
    w, h = size
    img = Image.new("RGB", size, top)
    px = img.load()
    for y in range(h):
        t = y / max(1, h - 1)
        r = int(top[0] + (bottom[0] - top[0]) * t)
        g = int(top[1] + (bottom[1] - top[1]) * t)
        b = int(top[2] + (bottom[2] - top[2]) * t)
        for x in range(w):
            px[x, y] = (r, g, b)
    return img

def diagonal_gradient(size, top_left, bottom_right):
    """Smooth diagonal gradient (top-left to bottom-right)."""
    w, h = size
    img = Image.new("RGB", size, top_left)
    px = img.load()
    max_d = math.hypot(w, h)
    for y in range(h):
        for x in range(w):
            t = math.hypot(x, y) / max_d
            r = int(top_left[0] + (bottom_right[0] - top_left[0]) * t)
            g = int(top_left[1] + (bottom_right[1] - top_left[1]) * t)
            b = int(top_left[2] + (bottom_right[2] - top_left[2]) * t)
            px[x, y] = (r, g, b)
    return img

def draw_stars(img, density=0.0008, seed=42):
    """Sprinkle small stars across the image."""
    random.seed(seed)
    draw = ImageDraw.Draw(img, "RGBA")
    w, h = img.size
    count = int(w * h * density)
    for _ in range(count):
        x = random.randint(0, w - 1)
        y = random.randint(0, h - 1)
        s = random.choice([1, 1, 1, 1, 2, 2, 3])
        alpha = random.randint(80, 220)
        draw.ellipse([x - s, y - s, x + s, y + s], fill=(255, 255, 255, alpha))
    return img

def draw_paper_plane(img, cx, cy, scale, tilt_deg=-15, glow=True):
    """Draw a stylized gold paper plane centered at (cx, cy) with a tilt."""
    base_w = 480 * scale  # plane width in px at scale=1
    # Build the plane on a transparent canvas, then rotate and paste
    canvas_size = int(base_w * 2)
    plane = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    d = ImageDraw.Draw(plane)
    bw = canvas_size
    cx0 = bw / 2
    cy0 = bw / 2

    # Plane outline points (paper plane facing right)
    points = [
        (cx0 - 0.42 * base_w, cy0 + 0.02 * base_w),   # tail bottom-left
        (cx0 + 0.46 * base_w, cy0 - 0.34 * base_w),   # nose-tip top-right
        (cx0 + 0.30 * base_w, cy0 + 0.30 * base_w),   # bottom fin tip
        (cx0 - 0.08 * base_w, cy0 + 0.10 * base_w),   # inner notch
        (cx0 - 0.26 * base_w, cy0 + 0.20 * base_w),   # tail mid
    ]
    # Inner darker fold (shadow)
    fold = [
        (cx0 + 0.46 * base_w, cy0 - 0.34 * base_w),
        (cx0 - 0.08 * base_w, cy0 + 0.10 * base_w),
        (cx0 + 0.30 * base_w, cy0 + 0.30 * base_w),
    ]

    # Glow (soft halo)
    if glow:
        glow_layer = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow_layer)
        gd.polygon(points, fill=(255, 209, 102, 90))
        glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=int(base_w * 0.08)))
        plane = Image.alpha_composite(plane, glow_layer)
        d = ImageDraw.Draw(plane)

    # Main body
    d.polygon(points, fill=GOLD + (255,), outline=ORANGE + (255,))
    # Shadow fold
    d.polygon(fold, fill=ORANGE + (255,))
    # Outline accent
    d.line(points + [points[0]], fill=(11, 20, 55, 255), width=max(2, int(base_w * 0.006)))

    # Rotate
    plane = plane.rotate(tilt_deg, resample=Image.BICUBIC)

    # Paste centered at (cx, cy)
    bbox = plane.getbbox()
    if bbox:
        cropped = plane.crop(bbox)
        cw, ch = cropped.size
        px = int(cx - cw / 2)
        py = int(cy - ch / 2)
        img.alpha_composite(cropped, (px, py))
    return img

# ---- Builders ----
def build_icon(size=1024, with_bg=True, glow=True):
    if with_bg:
        bg = vertical_gradient((size, size), BG_DARK, BG_LIGHT)
    else:
        bg = Image.new("RGB", (size, size), BG_DARK)
    img = bg.convert("RGBA")
    draw_stars(img, density=0.00045, seed=11)
    # Plane occupies center, slightly tilted down-right
    draw_paper_plane(img, size * 0.5, size * 0.52, scale=size / 1024.0, tilt_deg=-18, glow=glow)
    return img

def build_adaptive_icon(size=1024):
    """Foreground-only: transparent background so Android can apply its own."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    # Safe zone is ~66% center. Plane sized for safe zone.
    draw_paper_plane(img, size * 0.5, size * 0.5, scale=size / 1024.0 * 0.78, tilt_deg=-15, glow=False)
    return img

def build_splash(size=1024):
    bg = vertical_gradient((size, size), BG_DARK, BG_MID)
    img = bg.convert("RGBA")
    draw_stars(img, density=0.00035, seed=22)
    draw_paper_plane(img, size * 0.5, size * 0.5, scale=size / 1024.0 * 0.8, tilt_deg=-12, glow=True)
    return img

def build_feature_graphic():
    """1024x500 Play Store feature banner."""
    W, H = 1024, 500
    bg = diagonal_gradient((W, H), BG_DARK, BG_LIGHT)
    img = bg.convert("RGBA")
    draw_stars(img, density=0.00055, seed=7)
    # Plane on the right
    draw_paper_plane(img, W * 0.78, H * 0.55, scale=0.55, tilt_deg=-22, glow=True)

    # Title text on the left
    draw = ImageDraw.Draw(img)
    # Try common bold fonts; fallback to default if not found
    font_paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]
    font_title = None
    font_sub = None
    for fp in font_paths:
        if os.path.exists(fp):
            font_title = ImageFont.truetype(fp, 110)
            font_sub = ImageFont.truetype(fp, 34)
            break
    if font_title is None:
        font_title = ImageFont.load_default()
        font_sub = ImageFont.load_default()

    # Text shadow
    title = "SKY DASH"
    sub = "TAP. FLAP. DODGE."
    draw.text((62, 158), title, font=font_title, fill=(0, 0, 0, 130))
    draw.text((58, 154), title, font=font_title, fill=WHITE + (255,))
    draw.text((62, 290), sub, font=font_sub, fill=GOLD + (255,))

    # Small accent line
    draw.rectangle([58, 280, 200, 286], fill=GOLD + (255,))

    return img

# ---- Output ----
EXPO_IMG_DIR = "/app/frontend/assets/images"
STORE_DIR    = "/app/store_assets"
os.makedirs(STORE_DIR, exist_ok=True)

# Expo assets
build_icon(1024).save(f"{EXPO_IMG_DIR}/icon.png", "PNG")
build_adaptive_icon(1024).save(f"{EXPO_IMG_DIR}/adaptive-icon.png", "PNG")
build_splash(1024).save(f"{EXPO_IMG_DIR}/splash-image.png", "PNG")
# Tiny favicon
build_icon(48).resize((48, 48), Image.LANCZOS).save(f"{EXPO_IMG_DIR}/favicon.png", "PNG")

# Play Store assets
build_icon(512).save(f"{STORE_DIR}/icon-512.png", "PNG")
build_feature_graphic().save(f"{STORE_DIR}/feature-graphic-1024x500.png", "PNG")

print("✅ All assets generated.")
for p in [
    f"{EXPO_IMG_DIR}/icon.png",
    f"{EXPO_IMG_DIR}/adaptive-icon.png",
    f"{EXPO_IMG_DIR}/splash-image.png",
    f"{EXPO_IMG_DIR}/favicon.png",
    f"{STORE_DIR}/icon-512.png",
    f"{STORE_DIR}/feature-graphic-1024x500.png",
]:
    print("  -", p, "size:", os.path.getsize(p) // 1024, "KB")
