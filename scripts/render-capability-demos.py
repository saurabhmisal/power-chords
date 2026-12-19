"""Build the self-contained workflow diagrams from the same data as the pages.
Run with Python, Pillow, fonttools and brotli. Only the website's OFL fonts are used.
"""
import hashlib
import json
from io import BytesIO
from functools import lru_cache
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/capability-demos"
OUT.mkdir(parents=True, exist_ok=True)
INK, PAPER, PANEL, ACCENT, SMALL, LINE = "#090908", "#fcf4e9", "#fffaf2", "#fd5904", "#a83600", "#b3a696"

@lru_cache(None)
def font_bytes(display):
    family = "oswald" if display else "jetbrains-mono"
    font = TTFont(ROOT / f"assets/fonts/{family}-latin.woff2")
    instantiateVariableFont(font, {"wght": 700 if display else 500}, inplace=True)
    font.flavor = None
    buffer = BytesIO()
    font.save(buffer)
    return buffer.getvalue()

@lru_cache(None)
def face(size, display=False):
    return ImageFont.truetype(BytesIO(font_bytes(display)), size)

def layout(draw, text, w, height, size):
    """Fit complete words, including long workflow names, without clipping."""
    for px in range(size, 12, -1):
        font = face(px)
        lines = []
        for word in text.split():
            if lines and draw.textlength(lines[-1]+" "+word, font=font) <= w:
                lines[-1] += " "+word
            else:
                lines.append(word)
        leading = round(px*1.34)
        if len(lines)*leading <= height and all(draw.textlength(line,font=font)<=w for line in lines):
            return lines, font, leading
    raise ValueError(text)

def frame(c, step=None):
    image = Image.new("RGB",(1120,630),PAPER)
    draw = ImageDraw.Draw(image)
    def label(x,y,text,size=16,color=INK,display=False):
        draw.text((x,y),text,fill=color,font=face(size,display),anchor="lt")
    def paragraph(x,y,text,w,h,size=20,color=INK):
        lines,font,leading = layout(draw,text,w,h,size)
        for line in lines:
            draw.text((x,y),line,font=font,anchor="lt",fill=color)
            y += leading
    label(38,31,"POWER CHORDS   /   "+c["family"].upper(),17,SMALL)
    label(895,31,"WORKFLOW EXAMPLE",17)
    draw.line((38,66,1082,66),fill=INK,width=2)
    name = c["name"].upper()
    px = 54
    while draw.textlength(name,font=face(px,True)) > 1030:
        px -= 1
    label(38,88,name,px,display=True)
    phases = len(c["steps"])+2
    for i,(x,w,title) in enumerate([(38,300,"INPUT"),(372,376,"WORKFLOW"),(782,300,"OUTPUT")]):
        active = (step==0 and i==0) or (step==phases-1 and i==2) or (i==1 and (step is None or 0<step<phases-1))
        draw.rounded_rectangle((x,175,x+w,523),radius=9,fill=PANEL,outline=INK,width=2)
        if active:
            draw.rounded_rectangle((x+2,177,x+w-2,224),radius=7,fill=ACCENT)
            draw.rectangle((x+2,211,x+w-2,225),fill=ACCENT)
        label(x+18,192,"0"+str(i+1)+"   "+title,18)
        draw.line((x,226,x+w,226),fill=INK,width=2)
        if i<2:
            r=x+w
            draw.line((r+7,350,r+27,350),fill=INK,width=2)
            draw.polygon([(r+27,350),(r+20,344),(r+20,356)],fill=INK)
    paragraph(57,251,c["inputs"][0],264,81,21)
    draw.line((57,346,319,346),fill=LINE)
    paragraph(57,369,c["example"],264,138,17,SMALL)
    if step is None:
        label(393,258,"THE FIRST STEP",16,SMALL)
        msg=c["steps"][0]
    elif step==0:
        label(393,258,"PREPARE",16,SMALL)
        msg="Gather the inputs and describe the result you need."
    elif step==phases-1:
        label(393,258,"CHECK THE RESULT",16,SMALL)
        msg=c["validation"]
    else:
        label(393,258,f"STEP {step:02} / {phases-2:02}",16,SMALL)
        msg=c["steps"][step-1]
    paragraph(393,313,msg,334,182,25)
    for i,item in enumerate(c["outputs"][:3]):
        y=246+i*89
        draw.line([(802,y+10),(808,y+16),(819,y+3)],fill=SMALL,width=3)
        paragraph(829,y,item,235,83,20)
    if step is not None:
        for j in range(phases):
            x=38+1048*j/phases
            draw.rectangle((x,551,x+1048/phases-6,557),fill=ACCENT if j<=step else LINE)
    else:
        draw.line((38,552,1082,552),fill=LINE)
    label(38,582,"Illustrative walkthrough",16)
    label(838,582,"Review before use",16,SMALL)
    return image

apps=json.loads((ROOT/"data/app-demos.json").read_text())
manifest={}
for c in json.loads((ROOT/"data/capability-guides.json").read_text())["capabilities"]:
    name=c["slug"]
    c["example"]=apps[c["id"]]["task"]
    frame(c).save(OUT/(name+".png"),optimize=True)
    frames=[frame(c,i) for i in range(len(c["steps"])+2)]
    palette=frames[1].quantize(colors=128)
    frames=[im.quantize(palette=palette,dither=Image.Dither.NONE) for im in frames]
    frames[0].save(OUT/(name+".gif"),save_all=True,append_images=frames[1:],duration=9000,loop=0,disposal=1,optimize=True)
    payload=[c["name"],c["family"],c["inputs"],c["steps"],c["outputs"],c["example"]]
    manifest[name]=hashlib.sha256(json.dumps(payload,ensure_ascii=False,separators=(",",":")).encode()).hexdigest()
(OUT/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
print(f"Built {len(manifest)} walkthroughs and their static diagrams.")
