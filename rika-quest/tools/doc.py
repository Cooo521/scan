# はかせ10人 × （いい／わるい）のドット絵を作る（48×48、4倍で描いて縮める）
from PIL import Image, ImageDraw, ImageFilter
import math, json, base64, io
S=6; OL=(50,35,25,255); SKIN=(255,217,176,255); SKIN_E=(214,200,214,255)
def C(h,a=255): h=h.lstrip('#'); return (int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),a)
class Cv:
    def __init__(s): s.im=Image.new('RGBA',(48*S,48*S),(0,0,0,0)); s.d=ImageDraw.Draw(s.im)
    def P(s,pts): return [(x*S,y*S) for x,y in pts]
    def ell(s,cx,cy,rx,ry,f,o=OL,w=.8): s.d.ellipse([(cx-rx)*S,(cy-ry)*S,(cx+rx)*S,(cy+ry)*S],fill=f,outline=o,width=max(1,int(w*S)) if o else 0)
    def rect(s,x0,y0,x1,y1,f,o=OL,w=.8,r=1.2): s.d.rounded_rectangle([x0*S,y0*S,x1*S,y1*S],radius=r*S,fill=f,outline=o,width=max(1,int(w*S)) if o else 0)
    def poly(s,pts,f,o=OL,w=.8):
        s.d.polygon(s.P(pts),fill=f)
        if o: s.d.line(s.P(pts+[pts[0]]),fill=o,width=max(1,int(w*S)),joint='curve')
    def line(s,pts,c=OL,w=.8): s.d.line(s.P(pts),fill=c,width=max(1,int(w*S)),joint='curve')
    def arc(s,cx,cy,rx,ry,a0,a1,c=OL,w=.8): s.d.arc([(cx-rx)*S,(cy-ry)*S,(cx+rx)*S,(cy+ry)*S],a0,a1,fill=c,width=max(1,int(w*S)))
    def out(s): return s.im.resize((48,48),Image.LANCZOS)
def doctor(o,evil):
    c=Cv(); coat=C('#3a2a5a') if evil else C('#ffffff'); coat2=C('#2a1c44') if evil else C('#dfe6ee'); skin=SKIN_E if evil else SKIN
    hair=C(o['hair']); acc=C(o['acc'])
    # うしろがみ
    if o.get('long'): c.ell(24,20,12.4,12.6,hair)
    if o.get('bun'): c.ell(24,5.6,4.6,3.8,hair)
    if o.get('tail'): c.poly([(33,13),(40,15),(39,24),(34,21)],hair)
    # 足
    c.rect(19.2,38,22.8,43.6,C('#4a3a34')); c.rect(25.2,38,28.8,43.6,C('#4a3a34'))
    # うで（左は下げる、右は上げる）
    c.rect(12.6,28.4,16.6,36.6,coat,r=1.8); c.ell(14.4,37,2,2,skin)
    c.poly([(31,29),(36.4,24.6),(38.6,27),(33,32.6)],coat); c.ell(37.6,24.6,2.1,2.1,skin)
    # 白衣
    c.rect(15.6,26.4,32.4,39.6,coat,r=2.6)
    c.poly([(20.4,26.8),(24,33.4),(27.6,26.8)],acc if not evil else C('#7a3ab0'))
    c.line([(24,33.4),(24,39.2)],coat2,.7); 
    if evil:
        c.poly([(24,29.6),(26,32.4),(24,35.4),(22,32.4)],C('#c080ff'),C('#2a1c44'),.5)   # 大魔王の しるし
    else:
        c.ell(21.6,35.6,.7,.7,coat2,None); c.ell(26.4,35.6,.7,.7,coat2,None)
        c.rect(26.6,29.4,30.4,32.2,acc,C('#322319'),.4,.5)                              # むねの しるし
    # 頭
    c.ell(24,16.6,10.6,10.2,skin)
    # まえがみ
    h=o.get('front','cap')
    if h=='cap': c.poly([(13.6,15.6),(14.6,9.2),(19,6.4),(24,5.8),(29,6.4),(33.4,9.2),(34.4,15.6),(31,11.6),(24,10.2),(17,11.6)],hair)
    elif h=='bang': c.poly([(13.6,16),(14.6,9.2),(19,6.4),(24,5.8),(29,6.4),(33.4,9.2),(34.4,16),(31.6,13),(29,15),(26,12.4),(23,15),(20,12.6),(17,15)],hair)
    elif h=='part': c.poly([(13.6,16.4),(14.4,9.2),(19,6.4),(24,5.8),(29,6.4),(33.6,9.2),(34.4,16.4),(31,11.4),(26.6,9.8),(21,13),(16,13)],hair)
    elif h=='spiky': c.poly([(13.6,15.4),(13,8),(17,9.6),(18,4.4),(22,8),(24,3.2),(26.4,8),(30,4.4),(31,9.6),(35,8),(34.4,15.4),(31,11.6),(24,10.4),(17,11.6)],hair)
    elif h=='bald':
        c.ell(13.8,13.4,3.4,4.2,hair); c.ell(34.2,13.4,3.4,4.2,hair)
    # ぼうし
    hat=o.get('hat')
    if hat=='helmet': c.poly([(13.4,12.6),(14.6,7),(19.6,4.2),(24,3.6),(28.4,4.2),(33.4,7),(34.6,12.6)],acc); c.rect(12,11.4,36,13.8,acc,r=1)
    if hat=='safari': c.poly([(15.4,11.6),(16.4,6.6),(24,4.2),(31.6,6.6),(32.6,11.6)],acc); c.ell(24,11.8,14,2.6,acc); c.line([(16.2,10.4),(31.8,10.4)],C('#8a5a2a'),1)
    if hat=='beret': c.ell(24,7.4,10.6,4.6,acc); c.line([(24,3),(25.4,1.2)],OL,.9)
    # 顔
    for ex in (19.6,28.4):
        if evil:
            c.ell(ex,17.2,2.5,2.9,C('#ffe9e9'),OL,.5); c.ell(ex,17.5,1.5,1.9,C('#e0202a'),None); c.ell(ex,17.5,.6,.9,C('#3a0008'),None)
        else:
            c.ell(ex,17.2,2.5,2.9,C('#ffffff'),OL,.5); c.ell(ex,17.6,1.5,1.9,C(o.get('eye','#4a3220')),None); c.ell(ex-.5,16.7,.6,.6,C('#ffffff'),None)
    if evil:
        c.line([(16.4,12.6),(21.8,14.6)],OL,1.1); c.line([(31.6,12.6),(26.2,14.6)],OL,1.1)
        c.line([(20.6,23),(22.4,21.8),(24,23),(25.6,21.8),(27.4,23)],OL,.8)
        c.ell(16.2,21.4,1.8,1.2,C('#a070c0',150),None); c.ell(31.8,21.4,1.8,1.2,C('#a070c0',150),None)
    else:
        c.arc(24,20.6,3.2,2.6,20,160,OL,.9)
        c.ell(16.2,21.4,1.9,1.3,C('#ff9aa8',170),None); c.ell(31.8,21.4,1.9,1.3,C('#ff9aa8',170),None)
    if o.get('glass'):
        for ex in (19.6,28.4): c.ell(ex,17.2,3.5,3.7,None,C('#5a4a40') if not evil else C('#2a1c44'),.7)
        c.line([(23.1,17.2),(24.9,17.2)],C('#5a4a40'),.7)
    if o.get('beard'): c.poly([(18.6,22.4),(24,21.4),(29.4,22.4),(27.6,26.6),(24,27.8),(20.4,26.6)],C('#f4f4f4') if not evil else C('#c8c0d8'),OL,.6)
    if o.get('stache'): c.poly([(19.6,21.6),(24,20.4),(28.4,21.6),(26,23),(24,22.2),(22,23)],hair,OL,.5)
    # 小道具（右手）
    p=o['prop']; x,y=38.6,22
    dark=lambda col: tuple(int(v*.55) for v in col[:3])+(255,) if evil else col
    if p=='flower':
        c.line([(x,y+2),(x,y-9)],C('#3f9450'),1.2)
        for a in range(5): c.ell(x+math.cos(a*1.2566-1.57)*2.6,y-11+math.sin(a*1.2566-1.57)*2.6,2,2,dark(C('#ff8ab0')),OL,.4)
        c.ell(x,y-11,1.5,1.5,dark(C('#ffd84a')),OL,.4)
    if p=='net':
        c.line([(x,y+3),(x+1.6,y-9)],C('#a8763a'),1.1); c.ell(x+2.2,y-12.4,3.6,3.6,C('#ffffff',90),OL,.6); c.line([(x-.6,y-12.4),(x+5,y-12.4)],OL,.4); c.line([(x+2.2,y-15.4),(x+2.2,y-9.4)],OL,.4)
    if p=='heart':
        c.poly([(x,y-4.6),(x-4,y-9.2),(x-2.2,y-12.4),(x,y-10.8),(x+2.2,y-12.4),(x+4,y-9.2)],dark(C('#f0506a')),OL,.6); c.line([(x-2.6,y-9),(x-1,y-9),(x-.2,y-10.6),(x+.8,y-7.6),(x+1.4,y-9),(x+2.8,y-9)],C('#ffffff'),.6)
    if p=='sun':
        for a in range(8): c.line([(x+math.cos(a*.785)*3.4,y-9+math.sin(a*.785)*3.4),(x+math.cos(a*.785)*5.6,y-9+math.sin(a*.785)*5.6)],dark(C('#ffb03a')),1)
        c.ell(x,y-9,3.2,3.2,dark(C('#ffd84a')),OL,.6)
    if p=='star':
        pts=[]
        for i in range(10):
            r=5 if i%2==0 else 2.2; a=-1.5708+i*.6283; pts.append((x+math.cos(a)*r,y-9+math.sin(a)*r))
        c.poly(pts,dark(C('#ffe66a')),OL,.6)
    if p=='cloud':
        c.ell(x-2.4,y-8,3,2.6,dark(C('#ffffff')),OL,.5); c.ell(x+2.2,y-8,3.2,2.8,dark(C('#ffffff')),OL,.5); c.ell(x,y-10.2,3,2.8,dark(C('#ffffff')),OL,.5); c.rect(x-4.6,y-9,x+4.8,y-5.8,dark(C('#ffffff')),None,r=1.4)
        c.line([(x-3.2,y-5.6),(x+3.4,y-5.6)],OL,.5); c.line([(x-2,y-4),(x-3,y-1.6)],C('#5ab0f0'),.9); c.line([(x+1.6,y-4),(x+.6,y-1.6)],C('#5ab0f0'),.9)
    if p=='hammer':
        c.line([(x,y+3),(x+1,y-8)],C('#a8763a'),1.2); c.rect(x-3.4,y-12.4,x+4.6,y-8,dark(C('#9aa4b0')),OL,.6,.8)
    if p=='flask':
        c.poly([(x-1.4,y-13),(x+1.4,y-13),(x+1.4,y-9),(x+4.4,y-3.4),(x-4.4,y-3.4),(x-1.4,y-9)],C('#e8f6ff',220),OL,.6); c.poly([(x-2.6,y-6.6),(x+2.6,y-6.6),(x+4,y-3.8),(x-4,y-3.8)],dark(C('#5ab0f0')),None)
        c.rect(x-2.2,y-14,x+2.2,y-12.6,C('#dfe6ee'),OL,.4,.4)
    if p=='flame':
        c.poly([(x,y-14),(x+3.6,y-8),(x+2.8,y-4),(x,y-2.6),(x-2.8,y-4),(x-3.6,y-8),(x-1.4,y-9.6)],dark(C('#ff6a2a')),OL,.6); c.poly([(x,y-9.6),(x+1.6,y-6),(x,y-3.8),(x-1.6,y-6)],dark(C('#ffd84a')),None)
    if p=='thermo':
        c.rect(x-1.4,y-14,x+1.4,y-4,C('#ffffff'),OL,.6,1.2); c.ell(x,y-3.2,2.6,2.6,dark(C('#f0506a')),OL,.6); c.line([(x,y-10.4),(x,y-3.6)],dark(C('#f0506a')),1)
    im=c.out()
    if evil:   # むらさきの やみ（シルエットを ふくらませて うしろに しく）
        a=im.split()[3]; big=a.resize((48*3,48*3),Image.LANCZOS).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2.2)).resize((48,48),Image.LANCZOS)
        aura=Image.new('RGBA',(48,48),(150,70,220,0)); aura.putalpha(big.point(lambda v:int(v*.62)))
        aura.alpha_composite(im); im=aura
    return im
DOCS=[
 dict(id='plant',prop='flower',hair='#3f9450',acc='#8fd07a',front='bang',bun=1,long=0),
 dict(id='animal',prop='net',hair='#8a5a2a',acc='#c8a86a',front='cap',hat='safari',stache=1),
 dict(id='body',prop='heart',hair='#5a3a22',acc='#f08ab0',front='part',long=1,glass=1),
 dict(id='sunmoon',prop='sun',hair='#f08a2a',acc='#ffd84a',front='spiky'),
 dict(id='star',prop='star',hair='#3a4ab0',acc='#8ab0f0',front='bang',long=1,eye='#2a3a8a'),
 dict(id='weather',prop='cloud',hair='#5a9ad8',acc='#bfe3f5',front='part',tail=1),
 dict(id='earth',prop='hammer',hair='#5a4a3a',acc='#f0b03a',front='cap',hat='helmet',beard=1),
 dict(id='solution',prop='flask',hair='#7a3ab0',acc='#c8a0f0',front='bang',bun=1,glass=1),
 dict(id='gas',prop='flame',hair='#d8402c',acc='#ffb08a',front='spiky',glass=0),
 dict(id='heat',prop='thermo',hair='#b8b0a8',acc='#9ad0d0',front='bald',glass=1,stache=1)]
if __name__=='__main__':
    out={}
    sheet=Image.new('RGBA',(10*150,2*150),(34,34,54,255))
    for i,o in enumerate(DOCS):
        for e in (0,1):
            im=doctor(o,e); k=('dre_' if e else 'dr_')+o['id']; im.save(f'out/{k}.png')
            b=io.BytesIO(); im.save(b,'PNG',optimize=True); out[k]='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
            sheet.alpha_composite(im.resize((144,144),Image.NEAREST),(i*150+3,e*150+3))
    sheet.save('docs.png'); json.dump(out,open('docs.json','w')); print(len(out),sum(len(v) for v in out.values()))
