from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import base64

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "exports/ads/fourth-club-three-layouts-2026"
OUT.mkdir(parents=True, exist_ok=True)
TITLE = ROOT / "assets/ads-fonts/Allo-Black.otf"
SEMIBOLD = ROOT / "assets/ads-fonts/Allo-SemiBold.otf"
BODY = ROOT / "assets/ads-fonts/Allo-Regular.otf"
INK = "#17141f"
CREAM = "#fff9e9"
PAPER = "#fffdf8"
PINK = "#ff5f87"
GREEN = "#176b50"
YELLOW = "#ffd447"
MUTED = "#5e596b"
W, H = 1440, 1800
SW, SH = 1440, 2560

ADS = [
    dict(id="golf-girls", photo="assets/ads/golf-girls-friendship-generated.png", focus=(.5,.18), color=PINK, ink=INK,
         title="Find your golf girls.", body="Meet other women who love golf as much as you do."),
    dict(id="golf-crew", photo="assets/ads/golf-crew-generated.png", focus=(.5,.5), color=GREEN, ink=PAPER,
         title="New in town? Let’s golf.", body="Find local golfers and build your new golf crew."),
    dict(id="golf-connection", photo="assets/ads/social-connection-generated.png", focus=(.5,.5), color=CREAM, ink=INK,
         title="Golf beats small talk.", body="Meet someone new over a round of golf."),
    dict(id="wrong-crowd", photo="assets/ads/wrong-crowd-speaker-generated.png", focus=(.5,.5), color=INK, ink=PAPER,
         title="Good golf. Wrong crowd.", body="Find golf partners who enjoy the game the way you do."),
    dict(id="golf-schedule", photo="assets/pexels-golf/pexels-9207390.webp", focus=(.5,.22), color=YELLOW, ink=INK,
         title="You’re free. Nobody else is.", body="Find golfers who like to play when you do."),
]


def rgb(h):
    h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def font(path,size): return ImageFont.truetype(str(path),size)
def load(path): return Image.open(ROOT/path).convert('RGB')
def cover(im,size,focus=(.5,.5)):
    w,h=size; scale=max(w/im.width,h/im.height)
    rw,rh=round(im.width*scale),round(im.height*scale)
    im=im.resize((rw,rh),Image.Resampling.LANCZOS)
    dx,dy=rw-w,rh-h
    x=max(0,min(dx,round(dx*focus[0]))); y=max(0,min(dy,round(dy*focus[1])))
    return im.crop((x,y,x+w,y+h))
def paste_cover(canvas,path,box,focus=(.5,.5)):
    x,y,w,h=box; canvas.paste(cover(load(path),(w,h),focus),(x,y))
def text_w(d,s,f): return d.textbbox((0,0),s,font=f)[2]
def wrap(d,s,f,maxw):
    words=s.split(); lines=[]; line=''
    for word in words:
        test=(line+' '+word).strip()
        if text_w(d,test,f)<=maxw: line=test
        else:
            if line: lines.append(line)
            line=word
    if line: lines.append(line)
    return lines
def fit_title(d,s,maxw,maxsize=100,minsize=58):
    for z in range(maxsize,minsize-1,-2):
        f=font(TITLE,z)
        if max(text_w(d,t,f) for t in wrap(d,s,f,maxw))<=maxw: return f
    return font(TITLE,minsize)
def draw_brand(canvas,x,y,scale=1,dark=False):
    d=ImageDraw.Draw(canvas); ink=rgb(PAPER if dark else INK)
    size=round(76*scale); mark=Image.open(ROOT/'assets/the-fourth-club-icon-512.png').convert('RGBA').resize((size,size),Image.Resampling.LANCZOS)
    canvas.alpha_composite(mark,(x,y))
    d.text((x+round(96*scale),y-1),"The Fourth Club",font=font(SEMIBOLD,round(43*scale)),fill=ink)
    d.text((x+round(99*scale),y+round(48*scale)),"A GOLF PARTNER APP",font=font(SEMIBOLD,round(20*scale)),fill=ink)
def draw_copy(canvas,ad,box,scale=1,*,accent=None):
    x,y,w,h=box; d=ImageDraw.Draw(canvas); ink=rgb(ad['ink']); titlefont=fit_title(d,ad['title'],w,round(99*scale),round(56*scale))
    lines=wrap(d,ad['title'],titlefont,w); ty=y
    for line in lines:
        d.text((x,ty),line,font=titlefont,fill=rgb(accent or ad['ink']))
        ty+=round(titlefont.size*1.04)
    ty+=round(20*scale); bodyfont=font(BODY,round(35*scale)); bodylines=wrap(d,ad['body'],bodyfont,w)
    for line in bodylines:
        d.text((x+2,ty),line,font=bodyfont,fill=ink); ty+=round(45*scale)
    return ty
def draw_label(d,xy,text,fill,ink):
    x,y,w,h=xy; d.rounded_rectangle((x,y,x+w,y+h),radius=min(24,h//3),fill=rgb(fill)); d.text((x+22,y+12),text,font=font(SEMIBOLD,26),fill=rgb(ink))
def concept_marks(canvas,ad,area):
    x,y,w,h=area; d=ImageDraw.Draw(canvas); accent=rgb(PAPER if ad['id'] in ('golf-crew','wrong-crowd') else INK)
    if ad['id']=='golf-girls':
        for cx,cy,r in ((x+w-150,y+110,70),(x+w-75,y+235,20),(x+w-245,y+255,14)):
            d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=accent,width=4)
        for dx,dy in ((-20,-15),(12,-24),(25,9),(-18,23)):
            d.ellipse((x+w-150+dx-4,y+110+dy-4,x+w-150+dx+4,y+110+dy+4),fill=accent)
    elif ad['id']=='golf-crew':
        for inset in range(0,6):
            left=x+35+inset*31; top=y+40+inset*24
            d.arc((left,top,left+260,top+210),200,345,fill=accent,width=3)
            d.arc((x+w-300-inset*27,y+h-240-inset*20,x+w-40,y+h-25),20,165,fill=accent,width=3)
    elif ad['id']=='golf-connection':
        for r in (65,92,119):
            d.ellipse((x+w-205-r,y+h-160-r,x+w-205+r,y+h-160+r),outline=accent,width=3)
    elif ad['id']=='wrong-crowd':
        cx=x+w-165; cy=y+h//2
        for r in (48,78,108,138):
            d.arc((cx-r,cy-r,cx+r,cy+r),-68,68,fill=accent,width=5)
        d.rounded_rectangle((cx-32,cy-52,cx+16,cy+52),radius=8,outline=accent,width=5)
    else:
        cx=x+w-190; cy=y+155; r=110
        d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=accent,width=5)
        import math
        for n in range(12):
            a=math.radians(n*30); x1=cx+math.cos(a)*(r-14); y1=cy+math.sin(a)*(r-14)
            x2=cx+math.cos(a)*(r-3); y2=cy+math.sin(a)*(r-3)
            d.line((x1,y1,x2,y2),fill=accent,width=3)
        d.line((cx,cy,cx+28,cy-45),fill=accent,width=5); d.line((cx,cy,cx-42,cy+10),fill=accent,width=5)
def scenario_panel(canvas,ad,box,layout):
    x,y,w,h=box; layer=Image.new('RGBA',canvas.size,(0,0,0,0)); d=ImageDraw.Draw(layer); fill=rgb(ad['color'])+(255,)
    if ad['id']=='golf-girls':
        d.rounded_rectangle((x,y,x+w,y+h),radius=58,fill=fill)
    elif ad['id']=='golf-crew':
        d.polygon([(x,y+55),(x+w,y),(x+w,y+h-35),(x,y+h)],fill=fill)
        d.polygon([(x+40,y+70),(x+w-36,y+26),(x+w-36,y+40),(x+40,y+84)],fill=rgb(YELLOW)+(255,))
    elif ad['id']=='golf-connection':
        d.rectangle((x+25,y+18,x+w-25,y+h-18),fill=fill)
        d.rectangle((x+45,y+38,x+w-45,y+h-38),outline=rgb(INK)+(255,),width=3)
    elif ad['id']=='wrong-crowd':
        d.polygon([(x,y+5),(x+w,y+75),(x+w,y+h-15),(x,y+h-85)],fill=fill)
        d.line((x+10,y+85,x+w-10,y+155),fill=rgb(PINK)+(255,),width=13)
    else:
        d.rounded_rectangle((x,y,x+w,y+h),radius=30,fill=fill)
        d.ellipse((x+w-255,y+35,x+w-55,y+235),outline=rgb(INK)+(255,),width=5)
        import math
        for n in range(12):
            a=math.radians(n*30); cx=x+w-155; cy=y+135
            d.line((cx+math.cos(a)*83,cy+math.sin(a)*83,cx+math.cos(a)*96,cy+math.sin(a)*96),fill=rgb(INK)+(255,),width=3)
    canvas.alpha_composite(layer)
def wrong_photo(canvas,ad,box):
    x,y,w,h=box; gap=max(8,w//100); left=(w-gap)//2
    paste_cover(canvas,ad['photo'],(x,y,left,h),(.5,.5)); paste_cover(canvas,ad['second'],(x+left+gap,y,w-left-gap,h),(.5,.5))
    ImageDraw.Draw(canvas).rectangle((x+left,y,x+left+gap,y+h),fill=rgb(PAPER))
def photo(canvas,ad,box):
    if ad.get('second'): wrong_photo(canvas,ad,box)
    else: paste_cover(canvas,ad['photo'],box,ad['focus'])
def dim_image(canvas,amount=0.30):
    return ImageEnhance.Brightness(canvas.convert('RGB')).enhance(amount).convert('RGBA')
def panel(canvas,box,fill,r=0):
    d=ImageDraw.Draw(canvas); x,y,w,h=box
    if r: d.rounded_rectangle((x,y,x+w,y+h),radius=r,fill=rgb(fill))
    else: d.rectangle((x,y,x+w,y+h),fill=rgb(fill))
def draw_story(canvas,ad,layout):
    # Keep all essential content inside x=120–1320, y=420–1580. Photos run edge to edge.
    dark=ad['id'] in ('golf-crew','wrong-crowd')
    accent=YELLOW if ad['id']=='golf-crew' else (PINK if ad['id']=='wrong-crowd' else ad['ink'])
    if layout==1:
        # Full-screen photo with a compact lower caption band; the course scene fills the whole frame.
        photo(canvas,ad,(0,0,SW,SH)); panel(canvas,(0,1010,SW,600),ad['color'])
        draw_brand(canvas,120,1040,0.92,dark=dark)
        draw_copy(canvas,ad,(122,1180,1180,390),.94,accent=accent)
        if ad['id']=='wrong-crowd': draw_label(ImageDraw.Draw(canvas),(1030,1025,292,58),'SAME TEE TIME',PAPER,INK)
    elif layout==2:
        # Full-screen image with no card: darken the photograph evenly, then set the message directly on it.
        photo(canvas,ad,(0,0,SW,SH)); canvas.paste(dim_image(canvas,0.52))
        draw_brand(canvas,120,430,0.96,dark=True)
        copy_ad=dict(ad); copy_ad['ink']=PAPER
        light_accent=PINK if ad['id'] in ('golf-girls','wrong-crowd') else (YELLOW if ad['id'] in ('golf-crew','golf-schedule') else PAPER)
        copy_y=1160 if ad['id']=='golf-crew' else 1080
        draw_copy(canvas,copy_ad,(120,copy_y,1190,430),1.08,accent=light_accent)
        d=ImageDraw.Draw(canvas)
        if ad['id']=='wrong-crowd':
            for r in (42,72,102): d.arc((1130-r,800-r,1130+r,800+r),-65,65,fill=rgb(PINK),width=5)
        elif ad['id']=='golf-schedule':
            d.ellipse((1115,780,1335,1000),outline=rgb(YELLOW),width=5)
            for n in range(12):
                import math
                a=math.radians(n*30); cx=1225; cy=890
                d.line((cx+math.cos(a)*88,cy+math.sin(a)*88,cx+math.cos(a)*103,cy+math.sin(a)*103),fill=rgb(YELLOW),width=3)
    else:
        # A substantial, offset editorial panel sits over a full-bleed scene and uses its space for the message.
        photo(canvas,ad,(0,0,SW,SH)); scenario_panel(canvas,ad,(110,820,1220,700),layout)
        draw_brand(canvas,155,850,0.88,dark=dark)
        d=ImageDraw.Draw(canvas); d.rectangle((155,960,1280,968),fill=rgb(PAPER if dark else INK))
        copy_y=1120 if ad['id'] in ('golf-connection','wrong-crowd') else 1020
        draw_copy(canvas,ad,(155,copy_y,1050,330),.93,accent=accent)
        d.text((155,1450),'THE FOURTH CLUB  /  GOLF PARTNER APP',font=font(SEMIBOLD,21),fill=rgb(PAPER if dark else INK))

def build_story(ad,layout):
    canvas=Image.new('RGBA',(SW,SH),rgb(ad['color'])+(255,))
    draw_story(canvas,ad,layout)
    return canvas.convert('RGB')
def draw_feed(canvas,ad,layout):
    dark=ad['id'] in ('golf-crew','wrong-crowd')
    accent=YELLOW if ad['id']=='golf-crew' else (PINK if ad['id']=='wrong-crowd' else ad['ink'])
    if layout==1:
        # Photo-led concept frames; each uses its own scene and branded caption field.
        photo(canvas,ad,(0,0,W,1030)); panel(canvas,(0,940,W,860),ad['color'])
        draw_brand(canvas,88,1010,0.92,dark=dark)
        draw_copy(canvas,ad,(90,1190,1240,500),.95,accent=accent)
        if ad['id']=='wrong-crowd': draw_label(ImageDraw.Draw(canvas),(1030,960,320,58),'SAME TEE TIME',PAPER,INK)
    elif layout==2:
        # Magazine poster: the message leads, and the photo is a deliberate lower-half crop.
        panel(canvas,(0,0,W,H),ad['color']); concept_marks(canvas,ad,(0,0,W,H))
        draw_brand(canvas,88,92,0.95,dark=dark)
        draw_copy(canvas,ad,(88,285,1260,360),.98,accent=accent)
        photo(canvas,ad,(0,770,W,820))
        d=ImageDraw.Draw(canvas); d.rectangle((0,760,W,774),fill=rgb(PAPER if dark else INK))
        d.text((88,1630),'THE FOURTH CLUB  /  A GOLF PARTNER APP',font=font(SEMIBOLD,23),fill=rgb(PAPER if dark else INK))
    else:
        # Photograph runs edge to edge; concept-specific shaped panel replaces a floating card.
        photo(canvas,ad,(0,0,W,H)); scenario_panel(canvas,ad,(74,500,1292,770),layout)
        draw_brand(canvas,94,560,0.90,dark=dark)
        draw_copy(canvas,ad,(96,725,1190,440),.98,accent=accent)
def build_feed(ad,layout):
    canvas=Image.new('RGBA',(W,H),rgb(ad['color'])+(255,))
    draw_feed(canvas,ad,layout)
    return canvas.convert('RGB')
def svg_wrapper(png,svg):
    data=base64.b64encode(png.read_bytes()).decode('ascii')
    w,h=Image.open(png).size
    svg.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><image width="{w}" height="{h}" href="data:image/png;base64,{data}"/></svg>')
def contact_sheet(fmt,layout):
    cw,ch,tw,th=380,500,340,450
    sheet=Image.new('RGB',(cw*5,ch),(239,235,226)); d=ImageDraw.Draw(sheet)
    for i,ad in enumerate(ADS):
        p=OUT/f"{ad['id']}-layout-{layout}-{fmt}.png"
        im=Image.open(p).convert('RGB'); im.thumbnail((tw,th),Image.Resampling.LANCZOS)
        x=i*cw+(cw-im.width)//2; sheet.paste(im,(x,0))
        d.text((i*cw+12,462),ad['id'],font=font(SEMIBOLD,20),fill=rgb(INK))
    sheet.save(OUT/f"contact-sheet-layout-{layout}-{fmt}.jpg",quality=92)
def board15(fmt):
    story=fmt=='9x16'; cellw=250 if story else 290; cellh=350 if story else 300
    thumbw=cellw-20; thumbh=cellh-52; left=160
    sheet=Image.new('RGB',(left+3*cellw,5*cellh),(239,235,226)); d=ImageDraw.Draw(sheet)
    for row,ad in enumerate(ADS):
        d.text((16,row*cellh+18),ad['id'],font=font(SEMIBOLD,23),fill=rgb(INK))
        for col in (1,2,3):
            p=OUT/f"{ad['id']}-layout-{col}-{fmt}.png"
            im=Image.open(p).convert('RGB'); im.thumbnail((thumbw,thumbh),Image.Resampling.LANCZOS)
            x=left+(col-1)*cellw+(cellw-im.width)//2; y=row*cellh
            sheet.paste(im,(x,y)); d.text((left+(col-1)*cellw+12,y+cellh-43),f"LAYOUT {col}",font=font(SEMIBOLD,17),fill=rgb(INK))
    sheet.save(OUT/f"layout-board-15up-{fmt}.jpg",quality=92)

for ad in ADS:
    for layout in (1,2,3):
        for fmt,builder in (("4x5",lambda a,l:build_feed(a,l)),("9x16",lambda a,l:build_story(a,l))):
            dest=OUT/f"{ad['id']}-layout-{layout}-{fmt}.png"
            artwork=builder(ad,layout)
            artwork.save(dest,format='PNG',optimize=True)
            svg_wrapper(dest,dest.with_suffix('.svg'))
for n in (1,2,3):
    contact_sheet('4x5',n); contact_sheet('9x16',n)
board15('4x5'); board15('9x16')
print(f"Built {len(ADS)*3*2} PNGs and SVGs plus eight review sheets in {OUT}")
