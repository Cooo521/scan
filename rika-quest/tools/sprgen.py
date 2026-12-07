# 理科クエスト：新しい そうびの 絵（48x48、主人公に かさねる）
from PIL import Image, ImageDraw
import os
S = 4
OUT = (51, 35, 26, 255)
os.makedirs('new', exist_ok=True)

def load(k): return Image.open(f'spr/{k}.png').convert('RGBA')
def hexc(h, a=255):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)

class Cv:      # 4ばいで かいて、48に ちぢめる
    def __init__(s):
        s.im = Image.new('RGBA', (48 * S, 48 * S), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def sc(s, pts): return [(x * S, y * S) for x, y in pts]
    def poly(s, pts, fill, out=OUT, w=1): s.d.polygon(s.sc(pts), fill=hexc(fill) if isinstance(fill, str) else fill);
    def polyo(s, pts, fill, out=OUT, w=1.0):
        p = s.sc(pts); s.d.polygon(p, fill=hexc(fill) if isinstance(fill, str) else fill)
        s.d.line(p + [p[0]], fill=out, width=int(w * S), joint='curve')
    def rect(s, x0, y0, x1, y1, fill, out=OUT, w=1.0, r=0):
        s.d.rounded_rectangle([x0 * S, y0 * S, x1 * S, y1 * S], radius=r * S, fill=hexc(fill) if isinstance(fill, str) else fill, outline=out, width=int(w * S) if out else 0)
    def ell(s, x0, y0, x1, y1, fill, out=OUT, w=1.0):
        s.d.ellipse([x0 * S, y0 * S, x1 * S, y1 * S], fill=(hexc(fill) if isinstance(fill, str) else fill), outline=out, width=int(w * S) if out else 0)
    def line(s, pts, fill, w=1.0): s.d.line(s.sc(pts), fill=hexc(fill) if isinstance(fill, str) else fill, width=max(1, int(w * S)), joint='curve')
    def done(s, name, hard=True):
        im = s.im.resize((48, 48), Image.LANCZOS)
        if hard:
            px = im.load()
            for y in range(48):
                for x in range(48):
                    r, g, b, a = px[x, y]; px[x, y] = (r, g, b, 255) if a >= 110 else (0, 0, 0, 0)
        im.save(f'new/{name}.png'); return im

def tint(src, base, dark, name, post=None):
    im = load(src); px = im.load(); b = hexc(base); dk = hexc(dark)
    for y in range(48):
        for x in range(48):
            r, g, bl, a = px[x, y]
            if a == 0: continue
            v = max(r, g, bl) / 255
            if v < .42: continue                       # ふちどりは そのまま
            t = min(1, (v - .42) / .58) ** 1.3
            px[x, y] = tuple(int(dk[i] + (b[i] - dk[i]) * t) for i in range(3)) + (255,)
    if post: post(im, px)
    im.save(f'new/{name}.png'); return im

def is_fill(px, x, y):
    r, g, b, a = px[x, y]; return a > 0 and max(r, g, b) > 110

# ---------- ふく（白衣を もとに 色がえ） ----------
def rain(im, px):
    for y in (29, 33, 36): px[24, y] = hexc('#7a5a10')
    for x in range(14, 34):
        if is_fill(px, x, 38): px[x, 38] = hexc('#c9952a')
tint('p_a2', '#ffdc4a', '#b8862a', 'p_a6', rain)

def down(im, px):
    for y in (30, 34):
        for x in range(14, 34):
            if is_fill(px, x, y): px[x, y] = hexc('#a83424')
    for y in (24, 25, 26):
        for x in range(18, 30):
            if is_fill(px, x, y): px[x, y] = hexc('#fff3e0')
    for x in (20, 23, 26):
        if is_fill(px, x, 26): px[x, 26] = hexc('#d8c8b0')
tint('p_a2', '#ee5a44', '#8f2a1e', 'p_a7', down)

def wet(im, px):
    for y in range(27, 39):
        for x in (16, 31):
            if is_fill(px, x, y): px[x, y] = hexc('#4fd0e8')
    for y in range(26, 38):
        if is_fill(px, 23, y): px[23, y] = hexc('#c8ccd6')
    for x in range(14, 34):
        if is_fill(px, x, 32): px[x, 32] = hexc('#4fd0e8') if x not in (16, 23, 31) else px[x, 32]
tint('p_a2', '#34467a', '#1a2444', 'p_a8', wet)

def heat(im, px):
    for x in range(13, 35):
        if is_fill(px, x, 31): px[x, 31] = hexc('#ffd21a') if (x // 2) % 2 else hexc('#33231a')
        if is_fill(px, x, 36): px[x, 36] = hexc('#ff8a2a')
    for (x, y) in [(17, 28), (18, 27), (28, 33), (29, 34)]:
        if is_fill(px, x, y): px[x, y] = hexc('#ffffff')
tint('p_a2', '#c6ced9', '#687284', 'p_a9', heat)

def gown(im, px):
    src = load('p_a2').load()
    for y in range(24, 40):
        for x in range(20, 27):
            r, g, b, a = src[x, y]
            if a and 150 < max(r, g, b) < 200 and abs(r - b) < 14: px[x, y] = hexc('#ffd21a')
    for x in range(14, 34):
        if is_fill(px, x, 37): px[x, 37] = hexc('#ffd21a')
    for (x, y) in [(17, 30), (29, 29), (19, 34), (28, 34)]:
        if is_fill(px, x, y): px[x, y] = hexc('#fff6a0')      # 星の もよう
tint('p_a2', '#7a48b8', '#3c2268', 'p_a10', gown)

# ---------- あたま ----------
c = Cv()   # リボン
c.polyo([(30, 7), (22, 2), (21, 10)], '#e8452c'); c.polyo([(30, 7), (38, 2), (39, 10)], '#e8452c')
c.polyo([(29, 8), (26, 14), (29, 13)], '#c8351f'); c.polyo([(31, 8), (34, 14), (31, 13)], '#c8351f')
c.line([(24, 5), (27, 6.5)], '#ff9a86', .8); c.line([(36, 5), (33, 6.5)], '#ff9a86', .8)
c.ell(28, 5, 32, 9, '#ff6a50'); c.done('p_h5')

def safari(im, px):
    src = load('p_h4').load()
    for y in range(1, 15):
        for x in range(9, 40):
            r, g, b, a = src[x, y]
            if a and g > r + 20 and g > b + 40: px[x, y] = hexc('#dcc890')      # みどりの 十字を けす
    for x in range(13, 35):
        for y in (9,):
            if is_fill(px, x, y): px[x, y] = hexc('#7a4f2a')
    for (x, y) in [(16, 4), (17, 3), (18, 3)]:
        if is_fill(px, x, y): px[x, y] = hexc('#f4e8c0')
tint('p_h4', '#dcc890', '#8f7a48', 'p_h6', safari)

c = Cv()   # 宇宙ヘルメット
c.ell(7.5, 0.5, 40.5, 27, (190, 226, 255, 70), (150, 176, 200, 255), 1.0)
c.d.arc([11 * S, 3 * S, 30 * S, 20 * S], 185, 265, fill=(255, 255, 255, 235), width=int(1.3 * S))
c.d.arc([30 * S, 12 * S, 38 * S, 25 * S], 20, 70, fill=(255, 255, 255, 190), width=S)
c.rect(15, 24, 33, 28, '#c4ced8', OUT, 1.0, 1.5); c.line([(17, 26), (31, 26)], '#8a94a6', .8)
c.rect(22, 24.5, 26, 27.5, '#e0452c', None)
im = c.im.resize((48, 48), Image.LANCZOS); im.save('new/p_h7.png')

c = Cv()   # はかせぼうし
c.rect(14, 6, 34, 12, '#22222e', OUT, 1.0, 1)
c.polyo([(24, 0.5), (42, 5), (24, 10), (6, 5)], '#2e2e40', (21, 21, 30, 255), 1.0)
c.line([(12, 4.6), (24, 1.8)], '#5a5a78', .8)
c.line([(24, 5), (37, 6.2), (37, 13)], '#ffd21a', 1.0); c.rect(35.8, 12.5, 38.4, 17, '#ffd21a', (138, 90, 16, 255), .6, .5)
c.ell(22.8, 4, 25.4, 6.2, '#ffd21a', None); c.done('p_h8')

# ---------- どうぐ ----------
SKIN = '#ffd9b0'
def hand(c, x=37.2, y=25.6): c.rect(x, y, x + 3.2, y + 3.2, SKIN, (73, 54, 43, 255), .5, 1)

c = Cv()   # 虫とりあみ
c.polyo([(33, 9), (45.5, 9), (43, 20), (37, 21)], (255, 255, 255, 215), (150, 160, 176, 255), .6)
for x in (36, 39, 42): c.line([(x, 9.5), (x - .3, 19.5)], (176, 186, 200, 255), .4)
for y in (12.5, 16): c.line([(34, y), (44.6, y)], (176, 186, 200, 255), .4)
c.ell(32.2, 5.2, 46, 12, None, OUT, 1.2); c.ell(33.2, 6.2, 45, 11, None, hexc('#c8ccd6'), .7)
c.line([(38.8, 12), (38.8, 43)], OUT, 2.6); c.line([(38.8, 12.5), (38.8, 42.4)], '#a8703a', 1.2)
hand(c); c.done('p_w7')

c = Cv()   # 試験管
c.rect(35.6, 7.5, 42, 9.6, '#eaf6ff', OUT, .9, .8)
c.rect(36.3, 9, 41.3, 27, '#eaf6ff', OUT, 1.0, 2.4)
c.rect(37.3, 16, 40.3, 26, '#5fd35a', None, 0, 1.4); c.line([(37.3, 16.4), (40.3, 16.4)], '#b8f5a0', .7)
c.line([(37.6, 10.5), (37.6, 15)], '#ffffff', .6)
c.ell(38.6, 12.2, 40, 13.6, '#b8f5a0', None); c.ell(37.5, 3.6, 39.3, 5.4, '#b8f5a0', hexc('#3f9a3c'), .4); c.ell(40, 1, 41.4, 2.4, '#b8f5a0', hexc('#3f9a3c'), .4)
hand(c, 37.2, 24.6); c.done('p_w8')

c = Cv()   # 岩石ハンマー
c.line([(38.8, 14), (38.8, 42)], OUT, 2.8); c.line([(38.8, 14), (38.8, 41.4)], '#a8703a', 1.4)
c.polyo([(30.5, 12.5), (35, 8.5), (45.5, 8.5), (45.5, 15.5), (35, 15.5)], '#8a94a6', OUT, 1.0)
c.line([(35.5, 10.2), (44.2, 10.2)], '#dfe6ee', .9); c.line([(42.6, 9.5), (42.6, 14.6)], '#5a6474', .6)
hand(c); c.done('p_w9')

c = Cv()   # 丸底フラスコ
c.rect(36.4, 7, 41.8, 9, '#eaf6ff', OUT, .9, .6)
c.rect(37.2, 8.4, 41, 17, '#eaf6ff', OUT, 1.0)
c.ell(31.8, 14.5, 46.4, 29, '#eaf6ff', OUT, 1.0)
c.rect(38.2, 9.4, 40, 16.6, '#eaf6ff', None)
c.d.chord([33 * S, 15.6 * S, 45.2 * S, 27.9 * S], 15, 165, fill=hexc('#a45cf0'))
c.line([(34.2, 23.3), (44, 23.3)], '#d0a8ff', .7); c.line([(34.6, 18.5), (35.6, 16.9)], '#ffffff', .7)
c.ell(38, 3, 39.8, 4.8, '#d0a8ff', hexc('#6a3ab0'), .4); c.ell(41, .6, 42.4, 2, '#d0a8ff', hexc('#6a3ab0'), .4)
hand(c, 37.2, 28); c.done('p_w10')

c = Cv()   # レーザー
c.line([(38.9, 1.5), (38.9, 13)], (255, 150, 150, 255), 2.2); c.line([(38.9, 1), (38.9, 13)], '#ff3a3a', .9)
c.line([(36, 3.2), (41.8, 3.2)], '#ff8a8a', .7); c.line([(36.9, 1.2), (40.9, 5.2)], '#ff8a8a', .5); c.line([(40.9, 1.2), (36.9, 5.2)], '#ff8a8a', .5)
c.rect(37.4, 12, 40.4, 15, '#ff4a4a', OUT, .8, .6)
c.rect(36, 14.4, 41.8, 31, '#c8d0dc', OUT, 1.0, 1.4)
c.rect(37.2, 17, 40.6, 20.5, '#4aa8ff', hexc('#2a4a7a'), .5, .4); c.line([(37.3, 23), (40.5, 23)], '#8a94a6', .6); c.line([(37.3, 25), (40.5, 25)], '#8a94a6', .6)
hand(c, 37.2, 26.4); c.done('p_w11')

c = Cv()   # 人工えい星
c.line([(40.5, 22), (39.5, 25)], (200, 210, 224, 255), .5)
c.rect(38.4, 1, 42.8, 8.4, '#3f7fd0', OUT, .9); c.rect(38.4, 15, 42.8, 22.4, '#3f7fd0', OUT, .9)
for y in (3.4, 5.8, 17.4, 19.8): c.line([(39, y), (42.2, y)], '#9fd0ff', .5)
c.line([(40.6, 1.6), (40.6, 7.8)], '#9fd0ff', .4); c.line([(40.6, 15.6), (40.6, 21.8)], '#9fd0ff', .4)
c.rect(37, 7.8, 44.2, 15.6, '#ffd21a', OUT, 1.0, .8); c.rect(38.4, 9.4, 40.4, 11.4, '#fff6a0', None); c.ell(40.8, 12, 42.6, 13.8, '#e0452c', None)
c.line([(44.2, 11.6), (45.4, 11.6)], OUT, .8); c.d.pieslice([44.2 * S, 8.4 * S, 50 * S, 14.8 * S], 110, 250, fill=hexc('#f4f4fa'), outline=OUT, width=int(.8 * S))
c.rect(36.6, 24.6, 41, 30, '#8a94a6', OUT, .9, .8); c.ell(38, 26, 39.6, 27.6, '#e0452c', None)
c.done('p_w12')

# ---------- ほん（こん虫ずかんを もとに 色がえ） ----------
def book(name, base, dark, emblem):
    def post(im, px):
        b = hexc(base)
        for y in range(31, 39):
            for x in range(8, 15): px[x, y] = b
        for (x, y, col) in emblem: px[x, y] = hexc(col)
    tint('p_s3', base, dark, name, post)
Y, Wt, K = '#ffe24a', '#ffffff', '#33231a'
book('p_s6', '#58b4f0', '#2a5f96', [(9, 32, Y), (10, 32, Y), (9, 33, Y), (10, 33, Y), (11, 31, Y), (8, 31, Y),
     (10, 35, Wt), (11, 35, Wt), (12, 35, Wt), (9, 36, Wt), (10, 36, Wt), (11, 36, Wt), (12, 36, Wt), (13, 36, Wt), (11, 34, Wt), (12, 34, Wt), (10, 38, '#bfe6ff'), (12, 38, '#bfe6ff')])
G1, G2 = '#7ae8ff', '#e8fbff'
book('p_s7', '#b87a40', '#6a4420', [(11, 32, G2), (10, 33, G2), (11, 33, G1), (12, 33, G1), (9, 34, G2), (10, 34, G1), (11, 34, G1), (12, 34, G1), (13, 34, G1),
     (10, 35, G1), (11, 35, G1), (12, 35, '#3fb4d0'), (11, 36, '#3fb4d0'), (9, 37, '#8a8a8a'), (13, 37, '#8a8a8a')])
R1 = '#e0304a'
book('p_s8', '#f8a0bc', '#a8506c', [(9, 33, R1), (10, 33, R1), (12, 33, R1), (13, 33, R1), (9, 34, R1), (10, 34, Wt), (11, 34, R1), (12, 34, R1), (13, 34, R1),
     (9, 35, R1), (10, 35, R1), (11, 35, R1), (12, 35, R1), (13, 35, R1), (10, 36, R1), (11, 36, R1), (12, 36, R1), (11, 37, R1)])
P1 = '#ffc24a'
book('p_s9', '#5a3cc0', '#2a1a6a', [(10, 33, P1), (11, 33, P1), (12, 33, P1), (10, 34, P1), (11, 34, '#ffe9a0'), (12, 34, P1), (10, 35, P1), (11, 35, P1), (12, 35, P1),
     (8, 35, Wt), (9, 34, Wt), (13, 34, Wt), (14, 33, Wt), (9, 36, Wt), (13, 32, Wt), (9, 31, '#fff6a0'), (13, 37, '#fff6a0'), (8, 38, Wt)])

# ---------- 見本 ----------
def comp(parts):
    b = Image.new('RGBA', (48, 48), (0, 0, 0, 0))
    for p in parts:
        if not p: continue
        f = f'new/p_{p}.png' if os.path.exists(f'new/p_{p}.png') else f'spr/p_{p}.png'
        b.alpha_composite(Image.open(f).convert('RGBA'))
    return b
ex = [['hb', 'a6', 'h5', 's6', 'w7'], ['hb', 'a7', 'h6', 's7', 'w8'], ['hb', 'a8', 'h1', 's8', 'w9'], ['hb', 'a9', 'h7', 's9', 'w10'],
      ['hb', 'a10', 'h8', 's5', 'w11'], ['hb', 'a5', 'h7', 's9', 'w12'], ['hb', 'a2', 'h8', 's8', 'w10'], ['hb', 'a10', 'h5', 's6', 'w12']]
Z = 5
sh = Image.new('RGBA', (4 * 48 * Z, 2 * 48 * Z), (120, 170, 120, 255))
for i, e in enumerate(ex): sh.alpha_composite(comp(e).resize((48 * Z, 48 * Z), Image.NEAREST), ((i % 4) * 48 * Z, (i // 4) * 48 * Z))
sh.save('heroes_new.png')
print(sorted(os.listdir('new')))
