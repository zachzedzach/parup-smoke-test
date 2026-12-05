from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from math import ceil
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'exports/ads/fourth-club-selected-hits-2026/overlays/png'
UNITS=OUT.parent/'units'
F=ROOT/'assets/ads-fonts'
INK='#17141f'; CREAM='#fff9e9'; PAPER='#fffdf8'; PINK='#ff5f87'; GREEN='#176b50'; YELLOW='#ffd447'
ADS=[
 ('golf-girls','Find your golf girls.','Meet other women who love golf as much as you do.',PINK,INK,'girls','A GOLF PARTNER APP'),
 ('golf-crew','New in town? Let’s golf.','Find local golfers and build your new golf crew.',GREEN,PAPER,'crew','A GOLF PARTNER APP'),
 ('golf-connection','Golf beats small talk.','Meet someone new over a round of golf.',CREAM,INK,'connection','A GOLF PARTNER APP'),
 ('golf-connection-coffee-date','Better than a coffee date.','Meet someone new over a round of golf.',CREAM,INK,'connection','meet new people'),
 ('wrong-crowd','Good golf. Wrong crowd.','Find golf partners who enjoy the game the way you do.','#17141f',PAPER,'wrong','A GOLF PARTNER APP'),
 ('golf-schedule','You’re free. Nobody else is.','Find golfers who like to play when you do.',YELLOW,INK,'schedule','A GOLF PARTNER APP'),
]
def rgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def wrap(text,font,maxw):
 out=[]; line=''
 for word in text.split():
  test=(line+' '+word).strip()
  if font.getlength(test)<=maxw: line=test
  elif line: out.append(line); line=word
  else: out.append(word); line=''
 if line: out.append(line)
 return out
def build(ad,fmt):
 slug,title,body,bg,ink,style,descriptor=ad
 story=fmt=='9x16'; W,H=(1440,2560) if story else (1440,1800)
 cw=1260; x=(W-cw)//2; y=920 if story else 1030
 tf=ImageFont.truetype(str(F/'Allo-Black.otf'),78 if story else 82)
 bf_size=(42 if story else 44) if slug=='golf-connection-coffee-date' else (31 if story else 33)
 bf=ImageFont.truetype(str(F/'Allo-Regular.otf'),bf_size)
 nl=wrap(title,tf,cw-120); bl=wrap(body,bf,cw-120)
 title_y=165; title_lead=round(tf.size*1.07); body_y=title_y+len(nl)*title_lead+16; body_lead=round(bf.size*1.35)
 ch=body_y+len(bl)*body_lead+40
 im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
 # Distinct concept-specific panels, all cropped close to their text.
 if style=='girls':
  d.rounded_rectangle((x,y,x+cw,y+ch),radius=48,fill=rgb(bg))
 elif style=='crew':
  d.polygon([(x+24,y),(x+cw,y),(x+cw-24,y+ch),(x,y+ch)],fill=rgb(bg))
  d.polygon([(x+30,y+18),(x+cw-36,y+18),(x+cw-42,y+30),(x+25,y+30)],fill=rgb(YELLOW))
 elif style=='connection':
  d.rounded_rectangle((x,y,x+cw,y+ch),radius=12,fill=rgb(bg),outline=rgb(ink),width=4)
  d.rounded_rectangle((x+18,y+18,x+cw-18,y+ch-18),radius=5,outline=rgb(ink),width=2)
 elif style=='wrong':
  d.polygon([(x,y+7),(x+cw,y+40),(x+cw,y+ch-7),(x,y+ch-40)],fill=rgb(bg))
  d.line((x+25,y+136,x+cw-25,y+136),fill=rgb(PINK),width=9)
 else:
  d.rounded_rectangle((x,y,x+cw,y+ch),radius=36,fill=rgb(bg))
  cx=x+cw-95; cy=y+87; r=40
  d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=rgb(ink),width=5)
  d.line((cx,cy,cx,cy-22),fill=rgb(ink),width=5); d.line((cx,cy,cx+21,cy+12),fill=rgb(ink),width=5)
 # Cream inlay behind the pink logo and wordmark on the pink Golf Girls card.
 header_y=y+42
 if style=='girls':
  d.rounded_rectangle((x+35,header_y-12,x+570,header_y+93),radius=48,fill=rgb(CREAM),outline=(255,255,255),width=2)
 # Original website logo and Allo brand type.
 icon=Image.open(ROOT/'assets/the-fourth-club-icon.png').convert('RGBA').resize((58,58),Image.Resampling.LANCZOS)
 im.alpha_composite(icon,(x+54,header_y))
 d=ImageDraw.Draw(im)
 namefont=ImageFont.truetype(str(F/'Allo-SemiBold.otf'),34 if story else 36)
 desc_size=(27 if story else 29) if slug=='golf-connection-coffee-date' else (15 if story else 17)
 descfont=ImageFont.truetype(str(F/'Allo-SemiBold.otf'),desc_size)
 d.text((x+128,header_y+1),'The Fourth Club',font=namefont,fill=rgb(ink))
 d.text((x+131,header_y+44),descriptor,font=descfont,fill=rgb(ink))
 # Fit the panel to the last line plus a small, even bottom margin.
 ty=y+title_y
 for line in nl:
  d.text((x+60,ty),line,font=tf,fill=rgb(ink)); ty+=title_lead
 ty=y+body_y
 for line in bl:
  d.text((x+62,ty),line,font=bf,fill=rgb(ink)); ty+=body_lead
 if style in ('crew','wrong'):
  d.rounded_rectangle((x+cw-110,y+ch-23,x+cw-52,y+ch-16),radius=4,fill=rgb(YELLOW if style=='crew' else PINK))
 im.save(OUT/f'{slug}-{fmt}-overlay.png',optimize=True)
for ad in ADS:
 for fmt in ('4x5','9x16'): build(ad,fmt)
# Tight cropped units make the card itself easy to move in a photo editor.
UNITS.mkdir(parents=True,exist_ok=True)
for f in OUT.glob('*.png'):
 im=Image.open(f).convert('RGBA'); b=im.getchannel('A').getbbox(); pad=36
 crop=im.crop((max(0,b[0]-pad),max(0,b[1]-pad),min(im.width,b[2]+pad),min(im.height,b[3]+pad)))
 crop.save(UNITS/f.name,optimize=True)
# Contact board shows the actual compact cards, not the transparent placement canvases.
files=sorted(UNITS.glob('*.png')); cw,ch=300,245; tw,th=280,204; cols=4; rows=ceil(len(files)/cols)
board=Image.new('RGB',(cols*cw,rows*ch),(233,231,224)); d=ImageDraw.Draw(board)
for i,p in enumerate(files):
 card=Image.open(p).convert('RGBA'); card.thumbnail((tw,th),Image.Resampling.LANCZOS)
 tile=Image.new('RGBA',card.size,(190,190,190,255)); tile.alpha_composite(card)
 x=i%cols*cw+(cw-card.width)//2; y=i//cols*ch+4
 board.paste(tile.convert('RGB'),(x,y)); d.text((i%cols*cw+5,i//cols*ch+217),p.name,fill=(20,20,20))
board.save(OUT.parent/'overlay-review-board.jpg',quality=92)
board.save(OUT.parent/'overlay-unit-review-board.jpg',quality=92)
print('Built 12 tight overlays and 12 cropped moveable card units.')
