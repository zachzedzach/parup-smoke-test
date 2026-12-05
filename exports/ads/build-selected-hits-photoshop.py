from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, textwrap

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'exports/ads/fourth-club-selected-hits-2026'
WORK=OUT/'.psd-build'
PNG=OUT/'png'
PSD=OUT/'psd'
INK='#17141f'; CREAM='#fff9e9'; PAPER='#fffdf8'; PINK='#ff5f87'; GREEN='#176b50'; YELLOW='#ffd447'
ADS=[
 dict(id='golf-girls', layout=3, photo='assets/ads/golf-girls-friendship-generated.png', focus=(.5,.16), color=PINK, ink=INK, accent=INK, title='Find your golf girls.', body='Meet other women who love golf as much as you do.'),
 dict(id='golf-crew', layout=2, photo='assets/ads/golf-crew-generated.png', focus=(.5,.13), color=GREEN, ink=PAPER, accent=YELLOW, title='New in town? Let’s golf.', body='Find local golfers and build your new golf crew.'),
 dict(id='golf-connection', layout=3, photo='assets/ads/social-connection-generated.png', focus=(.5,.12), color=CREAM, ink=INK, accent=INK, title='Golf beats small talk.', body='Meet someone new over a round of golf.'),
 dict(id='wrong-crowd', layout=3, photo='assets/ads/wrong-crowd-speaker-generated.png', focus=(.5,.12), color='#17141f', ink=PAPER, accent=PINK, title='Good golf. Wrong crowd.', body='Find golf partners who enjoy the game the way you do.'),
 dict(id='golf-schedule', layout=3, photo='assets/campaign-2026-dec/golf-schedule-photo.webp', focus=(.5,.08), color=YELLOW, ink=INK, accent=INK, title='You’re free. Nobody else is.', body='Find golfers who like to play when you do.'),
]
MARK=ROOT/'assets/the-fourth-club-icon-512.png'
FONTS=ROOT/'assets/ads-fonts'

def cover(im, size, focus):
    w,h=size; scale=max(w/im.width,h/im.height)
    rw,rh=round(im.width*scale),round(im.height*scale)
    im=im.resize((rw,rh),Image.Resampling.LANCZOS)
    dx,dy=rw-w,rh-h
    x=max(0,min(dx,round(dx*focus[0]))); y=max(0,min(dy,round(dy*focus[1])))
    return im.crop((x,y,x+w,y+h))

def color(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def make_component(ad, fmt):
    story=fmt=='9x16'; w,h=(1440,2560) if story else (1440,1800)
    ph=1160 if story else 1120
    layer=Image.new('RGBA',(w,h),(0,0,0,0))
    photo=Image.open(ROOT/ad['photo']).convert('RGB')
    im=cover(photo,(w,ph),ad['focus'])
    layer.alpha_composite(im.convert('RGBA'),(0,0))
    layer.putpixel((w-1,h-1),color(ad['color'])+(1,))
    layer.save(WORK/f"{ad['id']}-{fmt}-photo.png")
    # Flat concept color backdrop is independent from the photograph.
    bg=Image.new('RGBA',(w,h),color(ad['color'])+(255,))
    bg.save(WORK/f"{ad['id']}-{fmt}-background.png")
    # Accent line plus separate brand mark layer.
    accent=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(accent)
    d.rectangle((0,ph-6,w,ph),fill=color(ad['accent'])+(255,))
    if ad['id']=='golf-crew':
        d.rectangle((90,ph+35,1350,ph+48),fill=color(YELLOW)+(255,))
    elif ad['id']=='golf-connection':
        d.rectangle((90,ph+35,1350,ph+39),fill=color(INK)+(255,))
        d.rectangle((90,ph+43,1350,ph+47),fill=color(PAPER)+(255,))
    elif ad['id']=='wrong-crowd':
        d.rectangle((90,ph+35,1350,ph+48),fill=color(PINK)+(255,))
    elif ad['id']=='golf-schedule':
        d.rectangle((90,ph+35,1350,ph+48),fill=color(INK)+(255,))
    accent.putpixel((w-1,h-1),color(ad['color'])+(1,)); accent.save(WORK/f"{ad['id']}-{fmt}-accents.png")
    mark=Image.new('RGBA',(w,h),(0,0,0,0)); icon=Image.open(MARK).convert('RGBA')
    if story:
        small=icon.resize((58,58),Image.Resampling.LANCZOS); mark.alpha_composite(small,(94,ph+78))
        # Oversized, restrained brand mark gives the lower safe-zone field a visual anchor.
        large=icon.resize((320,320),Image.Resampling.LANCZOS)
        large.putalpha(large.getchannel('A').point(lambda a: round(a*.55)))
        mark.alpha_composite(large,((w-320)//2,1950))
    else:
        small=icon.resize((58,58),Image.Resampling.LANCZOS); mark.alpha_composite(small,(90,1160))
    mark.putpixel((w-1,h-1),color(ad['color'])+(1,)); mark.save(WORK/f"{ad['id']}-{fmt}-logo.png")
    adcopy=dict(ad)
    if story:
        name=(150,ph+113,31); desc=(153,ph+145,15); title=(95,ph+278,72); body=(98,ph+445,30)
        lower=1950
    else:
        name=(160,1175,38); desc=(163,1217,18); title=(90,1325,88); body=(93,1510,34)
        lower=None
    # Use Allo metrics to wrap text deliberately; each line remains its own live Photoshop text layer.
    imfont=ImageFont.truetype(str(FONTS/'Allo-Black.otf'),title[2])
    bodyfont=ImageFont.truetype(str(FONTS/'Allo-Regular.otf'),body[2])
    max_title=1240; max_body=1240
    def lines_for(text, fnt, maxw):
        out=[]; line=''
        for word in text.split():
            test=(line+' '+word).strip()
            if fnt.getlength(test)<=maxw: line=test
            elif line: out.append(line); line=word
            else: out.append(word); line=''
        if line: out.append(line)
        return out
    tlines=lines_for(adcopy['title'],imfont,max_title)
    blines=lines_for(adcopy['body'],bodyfont,max_body)
    textinfo={'id':ad['id'],'format':fmt,'width':w,'height':h,'photoHeight':ph,'background':ad['color'],'ink':ad['ink'],'accent':ad['accent'],'brand':{'name':'The Fourth Club','descriptor':'A GOLF PARTNER APP','nameX':name[0],'nameBaseline':name[1],'nameSize':name[2],'descX':desc[0],'descBaseline':desc[1],'descSize':desc[2]},'headline':{'lines':tlines,'x':title[0],'baseline':title[1],'size':title[2],'leading':round(title[2]*1.05)},'body':{'lines':blines,'x':body[0],'baseline':body[1],'size':body[2],'leading':round(body[2]*1.25)},'largeMarkY':lower}
    (WORK/f"{ad['id']}-{fmt}.json").write_text(json.dumps(textinfo,ensure_ascii=False))

for ad in ADS:
    for fmt in ('4x5','9x16'):
        make_component(ad,fmt)

# Build the Photoshop JSX using the platform's own text engine, retaining live type layers.
jsx=[r'''#target photoshop
app.displayDialogs=DialogModes.NO;
var root = new Folder(%s);
var outPsd = new Folder(%s); if(!outPsd.exists) outPsd.create();
var outPng = new Folder(%s); if(!outPng.exists) outPng.create();
function px(n){return UnitValue(n,"px");}
function rgb(hex){var c=new SolidColor(); c.rgb.red=parseInt(hex.substr(1,2),16); c.rgb.green=parseInt(hex.substr(3,2),16); c.rgb.blue=parseInt(hex.substr(5,2),16); return c;}
function addImage(doc,path,name){var src=app.open(new File(path)); app.activeDocument=src; src.selection.selectAll(); src.selection.copy(); src.close(SaveOptions.DONOTSAVECHANGES); app.activeDocument=doc; doc.paste(); doc.activeLayer.name=name;}
function addText(doc,name,text,x,baseline,size,fontName,fill,leading){app.activeDocument=doc; var l=doc.artLayers.add(); l.kind=LayerKind.TEXT; l.name=name; var t=l.textItem; t.contents=text; t.position=[px(x),px(baseline)]; t.size=px(size); t.font=fontName; t.color=rgb(fill); t.justification=Justification.LEFT; t.antiAlias=AntiAlias.SHARP; if(leading){t.useAutoLeading=false; t.leading=px(leading);} return l;}
function savePng(doc,file){var dup=doc.duplicate(); dup.flatten(); var o=new PNGSaveOptions(); o.compression=6; o.interlaced=false; dup.saveAs(file,o,true,Extension.LOWERCASE); dup.close(SaveOptions.DONOTSAVECHANGES);}
function buildAd(meta){var w=meta.width,h=meta.height,base=meta.id+"-"+meta.format; var doc=app.documents.add(px(w),px(h),72,"The Fourth Club — "+base,NewDocumentMode.RGB,DocumentFill.TRANSPARENT);
 addImage(doc,File(root+"/"+base+"-background.png").fsName,"Background — brand color");
 addImage(doc,File(root+"/"+base+"-photo.png").fsName,"Photograph — unobstructed");
 addImage(doc,File(root+"/"+base+"-accents.png").fsName,"Accent details");
 addImage(doc,File(root+"/"+base+"-logo.png").fsName,"Brand mark");
 addText(doc,"Brand name",meta.brand.name,meta.brand.nameX,meta.brand.nameBaseline,meta.brand.nameSize,"Allo-SemiBold",meta.ink);
 addText(doc,"Descriptor",meta.brand.descriptor,meta.brand.descX,meta.brand.descBaseline,meta.brand.descSize,"Allo-SemiBold",meta.ink);
 for(var i=0;i<meta.headline.lines.length;i++) addText(doc,"Headline — line "+(i+1),meta.headline.lines[i],meta.headline.x,meta.headline.baseline+i*meta.headline.leading,meta.headline.size,"Allo-Black",meta.ink);
 for(var j=0;j<meta.body.lines.length;j++) addText(doc,"Supporting copy — line "+(j+1),meta.body.lines[j],meta.body.x,meta.body.baseline+j*meta.body.leading,meta.body.size,"Allo-Regular",meta.ink);
 var psd=new PhotoshopSaveOptions(); psd.layers=true; doc.saveAs(new File(outPsd.fsName+"/"+base+".psd"),psd,true,Extension.LOWERCASE); savePng(doc,new File(outPng.fsName+"/"+base+".png")); doc.close(SaveOptions.DONOTSAVECHANGES);
}
''' % (json.dumps(str(WORK)),json.dumps(str(PSD)),json.dumps(str(PNG)))]
for ad in ADS:
    for fmt in ('4x5','9x16'):
        meta=json.loads((WORK/f"{ad['id']}-{fmt}.json").read_text())
        jsx.append('buildAd('+json.dumps(meta,ensure_ascii=False)+');\n')
jsx.append('app.displayDialogs=DialogModes.ALL; alert("Built 10 layered PSDs and 10 matching PNG exports.");')
(WORK/'build-all.jsx').write_text('\n'.join(jsx),encoding='utf-8')
print('Prepared ten photo, color, logo, accent, and live-type layer sets.')
