from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
from pathlib import Path
import base64

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "exports/ads/fourth-club-smoke-test-2026"
FONT_TITLE = str(ROOT / "assets/ads-fonts/Allo-Black.otf")
FONT_TEXT = str(ROOT / "assets/ads-fonts/Allo-SemiBold.otf")
FONT_BODY = str(ROOT / "assets/ads-fonts/Allo-Regular.otf")
PALETTE = {
    "ink": "#17141f", "cream": "#fff9e9", "paper": "#fffdf8",
    "pink": "#ff5f87", "red": "#ec4778", "green": "#176b50", "yellow": "#ffd447",
    "muted": "#5e596b",
}

ADS = [
    {
        "id": "golf-girls", "photo": "assets/ads/golf-girls-friendship-generated.png", "focus": (0.5, 0.10),
        "panel": PALETTE["pink"], "title": ["Find your", "golf girls."],
        "copy": ["Meet other women who love golf", "as much as you do."],
        "background": "assets/ads/golf-girls-friendship-generated.png",
    },
    {
        "id": "golf-crew", "photo": "assets/pexels-golf/pexels-5044298.webp", "focus": (0.5, 0.5),
        "panel": PALETTE["green"], "title": ["New in town?", "Let’s golf."],
        "copy": ["Find local golfers and build", "your new golf crew."],
        "background": "assets/pexels-golf/pexels-5044298.webp",
    },
    {
        "id": "golf-connection", "photo": "assets/campaign-2026-dec/golf-connection-generated.png", "focus": (0.5, 0.12),
        "panel": PALETTE["cream"], "title": ["Skip small talk.", "Play nine."],
        "copy": ["Meet someone new through", "a shared round."],
        "background": "assets/campaign-2026-dec/golf-connection-generated.png",
    },
    {
        "id": "wrong-crowd", "photo": "assets/pexels-golf/pexels-32031151.webp", "focus": (0.5, 0.5),
        "second": "assets/pexels-golf/pexels-38728231.webp",
        "panel": PALETTE["ink"], "title": ["Good golf.", "Wrong crowd."],
        "copy": ["Find golf partners who enjoy", "the game the way you do."],
        "background": "assets/pexels-golf/pexels-32031151.webp",
    },
    {
        "id": "golf-schedule", "photo": "assets/pexels-golf/pexels-9207390.webp", "focus": (0.5, 0.22),
        "panel": PALETTE["yellow"], "title": ["You’re free.", "Nobody else is."],
        "copy": ["Find golfers who like to play", "when you do."],
        "background": "assets/pexels-golf/pexels-9207390.webp",
    },
]

FORMATS = {
    "4x5": (1440, 1800),
    "9x16": (1440, 2560),
    "1x1": (1440, 1440),
    "16x9": (1920, 1080),
}

def color(value):
    s = value.lstrip("#")
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))

def font(path, size):
    return ImageFont.truetype(path, size)

def load(relative):
    return Image.open(ROOT / relative).convert("RGB")

def cover(image, size, focus=(0.5, 0.5)):
    w, h = size
    scale = max(w / image.width, h / image.height)
    rw, rh = round(image.width * scale), round(image.height * scale)
    image = image.resize((rw, rh), Image.Resampling.LANCZOS)
    dx, dy = rw - w, rh - h
    left = max(0, min(dx, round(dx * focus[0])))
    top = max(0, min(dy, round(dy * focus[1])))
    return image.crop((left, top, left + w, top + h))

def rounded_mask(size, radius, corners=("tl", "tr", "bl", "br")):
    mask = Image.new("L", size, 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=radius, fill=255)
    if "tl" not in corners: d.rectangle((0, 0, radius, radius), fill=255)
    if "tr" not in corners: d.rectangle((size[0] - radius, 0, size[0], radius), fill=255)
    if "bl" not in corners: d.rectangle((0, size[1] - radius, radius, size[1]), fill=255)
    if "br" not in corners: d.rectangle((size[0] - radius, size[1] - radius, size[0], size[1]), fill=255)
    return mask

def paste_rounded(canvas, image, xy, radius, corners=("tl", "tr", "bl", "br")):
    canvas.paste(image, xy, rounded_mask(image.size, radius, corners))

def logo(canvas, x, y, size, panel_color):
    if panel_color == PALETTE["pink"]:
        ImageDraw.Draw(canvas).ellipse((x - 5, y - 5, x + size + 5, y + size + 5), fill=color(PALETTE["cream"]))
    icon = Image.open(ROOT / "assets/the-fourth-club-icon-512.png").convert("RGBA").resize((size, size), Image.Resampling.LANCZOS)
    canvas.alpha_composite(icon, (x, y))

def text_color(panel):
    return color(PALETTE["paper"] if panel in (PALETTE["green"], PALETTE["ink"]) else PALETTE["ink"])

def accent_color(panel):
    return color({
        PALETTE["green"]: PALETTE["yellow"], PALETTE["ink"]: PALETTE["pink"],
        PALETTE["cream"]: PALETTE["red"], PALETTE["yellow"]: PALETTE["green"],
        PALETTE["pink"]: PALETTE["paper"],
    }[panel])

def draw_brand(canvas, ad, x, y, size, wide=False):
    panel = ad["panel"]
    ink = text_color(panel)
    logo(canvas, x, y, size, panel)
    d = ImageDraw.Draw(canvas)
    brand_size = int(size * (0.53 if wide else 0.57))
    d.text((x + size + int(size * 0.28), y + int(size * 0.02)), "The Fourth Club", font=font(FONT_TEXT, brand_size), fill=ink)
    d.text((x + size + int(size * 0.30), y + int(size * 0.68)), "A GOLF PARTNER APP", font=font(FONT_TEXT, int(size * 0.25)), fill=ink, spacing=2)

def draw_message(canvas, ad, x, y, max_width, title_size, title_gap, copy_size, copy_gap):
    d = ImageDraw.Draw(canvas)
    primary, accent = text_color(ad["panel"]), accent_color(ad["panel"])
    title_font = font(FONT_TITLE, title_size)
    for i, line in enumerate(ad["title"]):
        line_ink = accent if i == len(ad["title"]) - 1 and len(ad["title"]) > 1 else primary
        while d.textbbox((0, 0), line, font=title_font)[2] > max_width and title_size > 36:
            title_size -= 2
            title_font = font(FONT_TITLE, title_size)
        d.text((x, y + i * title_gap), line, font=title_font, fill=line_ink)
    copy_y = y + len(ad["title"]) * title_gap + 18
    copy_font = font(FONT_BODY, copy_size)
    body = primary if ad["panel"] in (PALETTE["green"], PALETTE["ink"], PALETTE["pink"], PALETTE["yellow"]) else color(PALETTE["muted"])
    for i, line in enumerate(ad["copy"]):
        while d.textbbox((0, 0), line, font=copy_font)[2] > max_width and copy_size > 22:
            copy_size -= 1
            copy_font = font(FONT_BODY, copy_size)
        d.text((x + 3, copy_y + i * copy_gap), line, font=copy_font, fill=body)
    return copy_y + len(ad["copy"]) * copy_gap

def photo_into(canvas, ad, rect, radius=0, focus=None):
    x, y, w, h = rect
    if ad.get("second"):
        gap = max(8, w // 100)
        left_w = (w - gap) // 2
        left = cover(load(ad["photo"]), (left_w, h), (0.5, 0.5))
        right = cover(load(ad["second"]), (w - gap - left_w, h), (0.52, 0.5))
        canvas.paste(left, (x, y))
        canvas.paste(right, (x + left_w + gap, y))
        ImageDraw.Draw(canvas).rectangle((x + left_w, y, x + left_w + gap, y + h), fill=color(PALETTE["paper"]))
    else:
        photo = cover(load(ad["photo"]), (w, h), focus or ad["focus"])
        if radius:
            paste_rounded(canvas, photo, (x, y), radius)
        else:
            canvas.paste(photo, (x, y))

def build_portrait(ad, size, story=False):
    w, h = size
    if story:
        # Lead with a large photo and carry its brand-color caption field to the bottom edge.
        canvas = Image.new("RGBA", size, color(ad["panel"]) + (255,))
        story_focus = ad.get("story_focus", ad["focus"])
        photo_into(canvas, ad, (0, 0, w, 1080), focus=story_focus)
        panel_y = 960
        panel = Image.new("RGBA", (w, h - panel_y), color(ad["panel"]) + (255,))
        canvas.alpha_composite(panel, (0, panel_y))
        draw_brand(canvas, ad, 118, 1010, 72)
        draw_message(canvas, ad, 118, 1230, 1180, 84, 94, 34, 43)
        return canvas.convert("RGB")

    canvas = Image.new("RGBA", size, color(ad["panel"]) + (255,))
    panel_y = int(h * 0.53)
    photo_into(canvas, ad, (0, 0, w, panel_y))
    d = ImageDraw.Draw(canvas)
    d.rectangle((0, panel_y, w, h), fill=color(ad["panel"]))
    pad = int(w * 0.06)
    brand_y = panel_y + int(h * 0.045)
    brand_size = 66 if w == 1440 else 54
    draw_brand(canvas, ad, pad, brand_y, brand_size)
    title_size = 82 if w == 1440 else 68
    title_gap = 90 if w == 1440 else 75
    copy_size = 33 if w == 1440 else 27
    copy_gap = 42 if w == 1440 else 35
    draw_message(canvas, ad, pad, brand_y + brand_size + 38, w - 2 * pad, title_size, title_gap, copy_size, copy_gap)
    return canvas.convert("RGB")

def build_wide(ad, size):
    w, h = size
    canvas = Image.new("RGBA", size, color(ad["panel"]) + (255,))
    photo_w = int(w * 0.55)
    photo_into(canvas, ad, (0, 0, photo_w, h))
    x = photo_w + int(w * 0.055)
    max_width = w - x - int(w * 0.05)
    logo_size = 62
    brand_y = int(h * 0.33)
    draw_brand(canvas, ad, x, brand_y, logo_size, wide=True)
    title_size, title_gap, copy_size, copy_gap = 74, 82, 31, 40
    draw_message(canvas, ad, x, brand_y + logo_size + 48, max_width, title_size, title_gap, copy_size, copy_gap)
    return canvas.convert("RGB")

def build(ad, fmt):
    size = FORMATS[fmt]
    if fmt == "16x9":
        return build_wide(ad, size)
    return build_portrait(ad, size, story=(fmt == "9x16"))

def svg_wrapper(png_path, svg_path):
    data = base64.b64encode(png_path.read_bytes()).decode("ascii")
    width, height = Image.open(png_path).size
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}"><image width="{width}" height="{height}" href="data:image/png;base64,{data}"/></svg>'
    svg_path.write_text(svg)

for ad in ADS:
    for fmt in FORMATS:
        png_path = OUT / f'{ad["id"]}-{fmt}.png'
        svg_path = OUT / f'{ad["id"]}-{fmt}.svg'
        build(ad, fmt).save(png_path, format="PNG", optimize=True)
        svg_wrapper(png_path, svg_path)
        print(png_path.name)

def build_contact_sheet(fmt):
    ids = [ad["id"] for ad in ADS]
    if fmt == "16x9":
        # Keep landscape thumbnails in landscape cells; tall cells made them look tiny.
        cell_w, thumb_w, thumb_h, label_h = 340, 320, 180, 40
    else:
        cell_w, thumb_w, thumb_h, label_h = 340, 320, 390, 40
    sheet = Image.new("RGB", (len(ids) * cell_w, thumb_h + label_h), (233, 229, 219))
    draw = ImageDraw.Draw(sheet)
    label_font = font(FONT_BODY, 20)
    for index, ad_id in enumerate(ids):
        image = Image.open(OUT / f"{ad_id}-{fmt}.png").convert("RGB")
        image.thumbnail((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        x = index * cell_w + (cell_w - image.width) // 2
        sheet.paste(image, (x, 0))
        draw.text((index * cell_w + 8, thumb_h + 5), ad_id + "-" + fmt, font=label_font, fill=(23, 20, 31))
    sheet.save(OUT / f"contact-sheet-{fmt}.jpg", quality=92)

for fmt in FORMATS:
    build_contact_sheet(fmt)
