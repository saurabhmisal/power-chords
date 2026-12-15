"""Original Power Chords setup loops. Regenerate with uv run --with pillow==11.3.0 scripts/render-setup-gifs.py."""
from math import sin, pi
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / "assets" / "setup"
OUT.mkdir(exist_ok=True)
INK, PAPER, ORANGE, WHITE = "#090908", "#fcf4e9", "#fd5904", "#fffaf2"
S = 4


def xy(*coords):
    return tuple(round(v*S) for v in coords)


def line(*p, color=INK, width=2.2):
    draw.line(xy(*p), fill=color, width=round(width*S), joint="curve")


def box(x, y, w, h, fill=WHITE, r=4, edge=INK, width=2):
    draw.rounded_rectangle(xy(x, y, x+w, y+h), round(r*S), fill, edge, round(width*S))


def shape(*points, fill=WHITE):
    draw.polygon(xy(*points), fill=fill)
    line(*points, *points[:2])


def dot(x, y, r, fill=INK):
    draw.ellipse(xy(x-r, y-r, x+r, y+r), fill=fill)


def ease(t, start, end):
    f = min(1, max(0, (t-start)/(end-start)))
    return f*f*(3-2*f)


def move(t):
    return ease(t, .12, .48)-ease(t, .8, .99)


def check(x, y, t):
    if t <= 0:
        return
    r = 11*min(1, t*2)
    dot(x, y, r, INK)
    dot(x, y, max(0, r-2), ORANGE)
    if t > .55:
        line(x-5, y, x-1, y+4, x+5, y-4, width=2.6)


def cursor(x, y):
    shape(x, y, x+2, y+22, x+7, y+17, x+12, y+25, x+17, y+22, x+12, y+14, x+20, y+13, fill=ORANGE)


def file(x, y):
    shape(x,y, x+23,y, x+34,y+11, x+34,y+43, x,y+43)
    shape(x+23,y, x+23,y+11, x+34,y+11, fill=ORANGE)
    box(x+5,y+8,12,4,ORANGE,1,None)
    for i, length in enumerate((23, 23, 14)):
        line(x+5,y+19+i*7, x+5+length,y+19+i*7)


def pick(t):
    # The pointer lands on the second workflow, then the selection sticks.
    f = move(t)
    box(22,13,92,65)
    for i in range(3):
        y = 18+i*19
        selected = i == 1 and .46 < t < .9
        if selected:
            box(27,y,82,17,ORANGE,2,None)
        box(32,y+3,11,11,WHITE,2)
        if selected:
            line(34,y+8,37,y+11,41,y+5)
        line(50,y+8, [86,96,77][i],y+8)
    cursor(118-34*f, 62-17*f+2*sin(pi*ease(t,.43,.54)))


def download(t):
    f = move(t)
    file(51, 6+18*f)
    line(36,60,36,78,100,78,100,60,width=3)
    box(40,65,56,8,ORANGE,1,None)
    if .47 < t < .86:
        check(103,36,ease(t,.47,.6))
    else:
        y = 29+11*f
        line(103,y-13,103,y+8, color=ORANGE,width=4)
        line(94,y,103,y+9,112,y, color=ORANGE,width=4)


def attach(t, project=False):
    f = move(t)
    if project:
        shape(48,28,48,16,76,16,84,25,123,25,123,72,48,72,fill=ORANGE)
    else:
        box(48,14,76,57, WHITE,9)
        shape(62,69,62,81,77,69,fill=WHITE)
        line(63,69,76,69,color=WHITE,width=3)
        for x in (61,70,79):
            dot(x,24,2.2,ORANGE if x==61 else INK)
        line(49,32,122,32)
    x, y = 13+53*f, 26-15*sin(pi*f)+(4 if project else 11)*f
    if project:
        file(x,y)
        shape(40,41,118,41,125,72,47,72,fill=WHITE)
        line(63,57,72,57,77,51,86,63,92,57,104,57,color=ORANGE,width=3)
    else:
        if f < .96:
            file(x,y)
        else:
            box(56,39,60,24,ORANGE,5)
            box(62,44,10,14,WHITE,1)
            line(78,48,102,48)
            line(78,54,94,54)
    if .48 <= t < .87:
        check(118,22,ease(t,.48,.61))
    else:
        cursor(x+25,y+19)


def notes(t):
    box(32,11,75,67)
    for x in range(43,100,13):
        line(x,6,x,17,width=3)
    line(43,28,75,28,color=ORANGE,width=4)
    y = 42
    for i, length in enumerate((45,34,40)):
        y = 41+12*i
        progress = ease(t, .09+.18*i, .23+.18*i)
        if progress:
            line(43,y,43+length*progress,y)
        if progress < 1:
            break
    x = 43+length*progress
    shape(x,y,x+3,y-10,x+28,y-35,x+35,y-28,x+10,y-3,fill=ORANGE)
    line(x+3,y-10,x+10,y-3)
    line(x+22,y-29,x+29,y-22)
    if t > .66:
        check(105,68,ease(t,.66,.76))


def review(t):
    file(17,20)
    box(71,12,50,62)
    box(83,8,26,10,ORANGE,3)
    for i in range(3):
        y = 29+14*i
        box(78,y-4,9,9,WHITE,1)
        line(92,y,112,y)
        if t > .23+i*.21:
            line(79,y,82,y+3,88,y-5,color=ORANGE,width=3)
    f = move(t)
    x,y = 30+19*f, 40+18*f
    line(x+10,y+10,x+23,y+23,width=6)
    dot(x,y,15)
    dot(x,y,12,WHITE)
    line(x-8,y-3,x+8,y-3,color=ORANGE,width=3)
    line(x-8,y+4,x+4,y+4)


def frame(scene, t):
    global draw
    img = Image.new("RGB", xy(140,92),PAPER)
    draw = ImageDraw.Draw(img)
    scene(t)
    return img.resize((280,184),Image.Resampling.LANCZOS)


for name, scene in dict(pick=pick, download=download, chat=attach,
                        project=lambda t: attach(t,True), notes=notes, review=review).items():
    frames = [frame(scene, i/40) for i in range(40)]
    # One shared palette prevents colour flicker on fine strokes.
    strip = Image.new("RGB", (280,184*10))
    for i, img in enumerate(frames[::4]):
        strip.paste(img, (0,i*184))
    palette = strip.quantize(48)
    frames = [img.quantize(palette=palette,dither=Image.Dither.NONE) for img in frames]
    for img in frames:
        img.info["transparency"] = img.getpixel((0,0))
    frames[30].save(OUT / (name+".png"), optimize=True)
    frames[0].save(OUT / (name+".gif"), save_all=True, append_images=frames[1:],
                   duration=90, disposal=2, loop=0, optimize=True)
