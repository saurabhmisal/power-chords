"""Build original workflow animations with the same art and labels as the guides.
Run with Node 22 and Pillow, fonttools, brotli and resvg-py.
"""
import hashlib
import json
import subprocess
from functools import lru_cache
from io import BytesIO
from pathlib import Path

import resvg_py
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/capability-demos"
OUT.mkdir(parents=True, exist_ok=True)
INK, PAPER, ORANGE, RUST = "#19150f", "#fffaf2", "#ff671c", "#a83600"


@lru_cache(None)
def font_bytes(weight):
    font = TTFont(ROOT / "assets/fonts/work-sans-latin.woff2")
    instantiateVariableFont(font, {"wght": weight}, inplace=True)
    font.flavor = None
    buffer = BytesIO()
    font.save(buffer)
    return buffer.getvalue()


@lru_cache(None)
def face(size, weight=500):
    return ImageFont.truetype(BytesIO(font_bytes(weight)), size)


def centered(draw, x, y, text, width, height, size, color=INK, weight=600):
    """Wrap full labels and fail the build instead of clipping long words."""
    for px in range(size, 16, -1):
        font = face(px, weight)
        lines = []
        for word in text.split():
            if lines and font.getlength(lines[-1]+" "+word) <= width:
                lines[-1] += " "+word
            else:
                lines.append(word)
        leading = round(px*1.17)
        if len(lines)*leading <= height and all(font.getlength(line) <= width for line in lines):
            for i, line in enumerate(lines):
                draw.text((x, y+(i-(len(lines)-1)/2)*leading), line, font=font,
                          anchor="mm", fill=color)
            return
    raise ValueError(text)


def render(svg, width=252):
    svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
    return Image.open(BytesIO(resvg_py.svg_to_bytes(svg_string=svg, width=width))).convert("RGBA")


def caption_for(view, step):
    phases = len(view["steps"])+2
    if step is None:
        title, caption = view["frame_copy"]["labels"]["first"], view["steps"][0]
    elif step == 0:
        title, caption = view["frame_copy"]["labels"]["task"], view["frame_copy"].get("example",view["example"])
    elif step == phases-1:
        title, caption = view["frame_copy"]["labels"]["review"], view["frame_copy"]["review"]
    else:
        title, caption = f"STEP {step} OF {phases-2}", view["steps"][step-1]
    return title, caption


def portrait(view, art, step=None):
    # A phone-sized diagram reads vertically. Keep the labels and progress in
    # the same order as the wide version, with one full row for each stage.
    image = Image.new("RGB", (640, 860), PAPER)
    draw = ImageDraw.Draw(image)
    phases = len(view["steps"])+2
    stage = None if step is None else (0 if step == 0 else 2 if step == phases-1 else 1)
    for i, label in enumerate([view["inputs"][0], view["action"], view["outputs"][0]]):
        y = 102 + i*194
        if stage == i:
            draw.rounded_rectangle((16, y-82, 624, y+82), radius=20, fill="#ffead9")
        icon = art[i]
        image.paste(icon, (26, y-icon.height//2), icon)
        centered(draw, 407, y-52, ["INPUT", "PROCESS", "OUTPUT"][i], 380, 36, 28, RUST)
        centered(draw, 407, y+16, label[0].upper()+label[1:], 391, 105, 36)
    # Draw connectors above the highlight on either adjoining row.
    for y in [102, 296]:
        draw.line((110, y+71, 110, y+121), fill=INK, width=5)
        draw.line([(96, y+109), (110, y+123), (124, y+109)], fill=INK, width=5)
    title, caption = caption_for(view, step)
    draw.rounded_rectangle((16, 596, 624, 844), radius=22, fill=INK)
    centered(draw, 320, 632, title, 560, 38, 28, "#ffab70")
    centered(draw, 320, 730, caption, 555, 147, 35, PAPER, 500)
    if step is not None:
        for i in range(phases):
            left = 54 + 540*i/phases
            draw.rounded_rectangle((left, 817, left+540/phases-8, 823), radius=3,
                                   fill=ORANGE if i <= step else "#655f57")
    return image


def frame(view, art, step=None):
    image = Image.new("RGB", (1120, 630), PAPER)
    draw = ImageDraw.Draw(image)
    centered(draw, 560, 49, view["name"], 1060, 60, 43)
    phases = len(view["steps"])+2
    stage = None if step is None else (0 if step == 0 else 2 if step == phases-1 else 1)
    labels = [view["inputs"][0], view["action"], view["outputs"][0]]
    for i, x in enumerate([194, 560, 926]):
        active = stage == i
        if active:
            draw.rounded_rectangle((x-166, 96, x+166, 415), radius=28, fill="#ffead9")
        centered(draw, x, 127, ["INPUT", "PROCESS", "OUTPUT"][i], 270, 32, 24, RUST)
        spot = art[i]
        image.paste(spot, (x-spot.width//2, 242-spot.height//2), spot)
        label = labels[i]
        centered(draw, x, 365, label[0].upper()+label[1:], 306, 86, 30)
        if i < 2:
            mid = x+183
            draw.line((mid-45, 242, mid+40, 242), fill=INK, width=5)
            draw.line([(mid+25, 226), (mid+42, 242), (mid+25, 258)], fill=INK, width=5)
    draw.rounded_rectangle((28, 438, 1092, 606), radius=23, fill=INK)
    title, caption = caption_for(view, step)
    centered(draw, 560, 470, title, 980, 34, 24, "#ffab70")
    centered(draw, 560, 538, caption, 1000, 94, 34, PAPER, 500)
    if step is not None:
        span = 960/phases
        for j in range(phases):
            left = 80+j*span
            draw.rounded_rectangle((left, 590, left+span-8, 595), radius=2,
                                   fill=ORANGE if j <= step else "#655f57")
    return image


# Load all illustrations once. Each stage uses the guide's own hand-drawn SVG.
views = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
import {guideView} from './scripts/capability-pages.mjs';
import {workflowStory} from './scripts/skill-art.mjs';
import data from './data/capability-guides.json' with {type:'json'};
console.log(JSON.stringify(data.capabilities.map(c=>({...guideView(c),...workflowStory(c.id)}))));
"""], cwd=ROOT))
apps = json.loads((ROOT/"data/app-demos.json").read_text())
copy = json.loads((ROOT/"data/gif-copy.json").read_text())
assert copy["schemaVersion"] == 1
manifest = {}
guides = json.loads((ROOT/"data/capability-guides.json").read_text())["capabilities"]
by_slug = {view["slug"]: view for view in views}
for c in guides:
    name = c["slug"]
    view = by_slug[name]
    view["example"] = apps[c["id"]]["task"]
    view["frame_copy"] = {"labels":copy["labels"], **copy["capabilities"][name]}
    art = [render(svg) for svg in view["art"]]
    for filename, draw_frame, icons in [(name, frame, art), (name+"-mobile", portrait, [render(svg, 168) for svg in view["art"]])]:
        draw_frame(view, icons).save(OUT/(filename+".png"), optimize=True)
        frames = [draw_frame(view, icons, i) for i in range(len(view["steps"])+2)]
        palette = frames[1].quantize(colors=128)
        frames = [im.quantize(palette=palette, dither=Image.Dither.NONE) for im in frames]
        frames[0].save(OUT/(filename+".gif"), save_all=True, append_images=frames[1:],
                       duration=[6000]+[4500]*len(view["steps"])+[7000], disposal=1, optimize=True)
    payload = [c["name"], c["family"], c["inputs"], c["steps"], c["outputs"], view["example"], c["validation"], view["action"], view["art"], view["frame_copy"]]
    manifest[name] = hashlib.sha256(json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode()).hexdigest()
(OUT/"manifest.json").write_text(json.dumps(manifest, indent=2)+"\n")
print(f"Built {len(manifest)} walkthroughs and their static diagrams.")
