# 理科クエスト：ワールドマップ（サイエンシア）を えがく
import numpy as np, random, math, json
from PIL import Image, ImageDraw

W, H = 240, 270
rnd = random.Random(11)

def vnoise(scale, seed):
    r = np.random.RandomState(seed)
    gw, gh = W // scale + 3, H // scale + 3
    g = (r.rand(gh, gw) * 255).astype('uint8')
    im = Image.fromarray(g).resize((gw * scale, gh * scale), Image.BICUBIC)
    return np.asarray(im, dtype=float)[:H, :W] / 255

yy, xx = np.mgrid[0:H, 0:W].astype(float)
N1, N2, N3 = vnoise(24, 1), vnoise(10, 2), vnoise(5, 3)
NO = (N1 - .5) * .5 + (N2 - .5) * .3 + (N3 - .5) * .12

def blob(cx, cy, rx, ry):
    return 1 - ((xx - cx) / rx) ** 2 - ((yy - cy) / ry) ** 2

# ---------- 地形 ----------
f = np.maximum.reduce([
    blob(62, 132, 50, 70),     # 西（生物）
    blob(62, 200, 46, 40),     # 南西（研究所）
    blob(128, 74, 70, 40),     # 北
    blob(182, 138, 42, 80),    # 東
    blob(132, 204, 74, 42),    # 南
    blob(120, 140, 62, 60),    # まんなか
])
f = f + NO
f = np.minimum(f, -blob(216, 62, 20, 17) * .9 + .05)       # 北東の入り江（あらしの海）
land = f > 0
for (cx, cy, rx, ry) in [(26, 36, 10, 6), (222, 244, 11, 7), (18, 250, 7, 5), (226, 22, 8, 5)]:
    land |= (blob(cx, cy, rx, ry) + NO * .6) > 0
lake = (blob(122, 139, 25, 17) + NO * .5) > 0
isle = (blob(122, 140, 9, 6.5) + NO * .2) > 0
land &= ~(lake & ~isle)
# 川：湖から 南の海へ
river = np.zeros((H, W), bool)
ry_ = 152.0
rx_ = 118.0
RIV = []
while ry_ < 262:
    rx_ = 116 + 5 * math.sin(ry_ / 13.0) - (ry_ - 152) * .06
    RIV.append((rx_, ry_))
    river |= ((xx - rx_) ** 2 + (yy - ry_) ** 2) < 3.2
    ry_ += 1
river &= land
land &= ~river
water = ~land

def dilate(m):
    o = m.copy()
    o[1:, :] |= m[:-1, :]; o[:-1, :] |= m[1:, :]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]
    return o

def dist(m, k):       # m からの きょり（k まで）
    d = np.full((H, W), k + 1, int)
    cur = m.copy(); d[cur] = 0
    for i in range(1, k + 1):
        nxt = dilate(cur); d[nxt & ~cur] = i; cur = nxt
    return d

dl = dist(land, 14)        # 海から見た 陸までの きょり
dw = dist(water, 6)        # 陸から見た 水までの きょり

def hexc(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

img = np.zeros((H, W, 3), 'uint8')
# 海
SEA = [hexc(c) for c in ['#8fd3f4', '#5fb4ec', '#3f93df', '#2f7bd0', '#2668bd', '#2059aa']]
band = np.clip((dl - 1) // 3, 0, 5)
dith = ((xx + yy) % 2 == 0)
band2 = np.clip((dl + 1) // 3, 0, 5)
bsel = np.where(dith, band, band2)
for i, c in enumerate(SEA):
    img[water & (bsel == i)] = c
img[water & (dl == 1)] = hexc('#e6f7ff')        # 波うちぎわ
inl = lake & ~isle | river
img[inl] = hexc('#4aa3e6')
img[inl & (dist(land, 2) == 1)] = hexc('#7cc4f2')

# 陸の 地方わけ
seeds = [('bio', 44, 100), ('bio', 60, 150), ('bio', 82, 122), ('geo', 150, 58), ('geo', 192, 96), ('geo', 100, 60),
         ('chem', 150, 208), ('chem', 200, 190), ('chem', 172, 236), ('home', 62, 208), ('home', 122, 176), ('dark', 122, 140)]
best = np.full((H, W), 1e9); reg = np.zeros((H, W), int)
names = ['bio', 'geo', 'chem', 'home', 'dark']
for nm, sx, sy in seeds:
    d = np.hypot(xx - sx, yy - sy) + (N2 - .5) * 26 + (N3 - .5) * 8
    if nm == 'dark': d = d + 999
    m = d < best; best[m] = d[m]; reg[m] = names.index(nm)
reg[isle] = 4
PAL = {
    0: ['#4c9e3c', '#3f8a34', '#62b44a'],      # 生物：こい みどり
    1: ['#9aa0b4', '#858ba2', '#b3b8c8'],      # 地学：岩の 高地
    2: ['#dcc48e', '#c6aa72', '#ead8a8'],      # 化学：かわいた 台地
    3: ['#86cf58', '#6fb94a', '#a4e070'],      # 草原
    4: ['#4b3a63', '#3a2c50', '#5e4a7c'],      # うちゅうの はて
}
tex = np.random.RandomState(5).rand(H, W)
for r, cols in PAL.items():
    m = land & (reg == r)
    img[m] = hexc(cols[0])
    img[m & (tex < .07)] = hexc(cols[1])
    img[m & (tex > .95)] = hexc(cols[2])
# すなはま
sand = land & (dw <= 2) & (reg != 4)
img[sand] = hexc('#f3e3a6')
img[sand & (dw == 2) & dith] = hexc('#e2cd88')
img[land & (dw == 1) & (reg == 4)] = hexc('#2a1f3a')

im = Image.fromarray(img).convert('RGBA')
d = ImageDraw.Draw(im)
OUT = '#23262e'

# ---------- 道 ----------
POS = {  # 歩く 点（240x270 の 上の 位置）
    'lab': (58, 214), 'j1': (50, 186), 'b3': (40, 160), 'b2': (80, 132), 'j2': (58, 116), 'b1': (40, 96),
    'jn': (86, 72), 'e1': (146, 62), 'j3': (160, 86), 'e3': (176, 110), 'e2': (204, 92),
    'je': (200, 146), 'c2': (204, 192), 'js': (92, 214), 'jb': (126, 186), 'jm': (124, 160), 'maou': (122, 144),
    'c1': (152, 196), 'c3': (170, 238), 'j4': (190, 218),
}
ROADS = [('lab', 'j1'), ('j1', 'b3'), ('b3', 'b2'), ('b2', 'j2'), ('j2', 'b1'), ('b1', 'jn'), ('jn', 'e1'), ('e1', 'j3'), ('j3', 'e3'),
         ('e3', 'e2'), ('e3', 'je'), ('je', 'c2'), ('lab', 'js'), ('js', 'jb'), ('jb', 'c1'), ('jb', 'jm'), ('jm', 'maou'),
         ('c1', 'c2'), ('c1', 'c3'), ('c2', 'j4'), ('j4', 'c3')]
roadmask = Image.new('L', (W, H), 0)
rd = ImageDraw.Draw(roadmask)
for a, b in ROADS:
    rd.line([POS[a], POS[b]], fill=255, width=3)
rm = np.asarray(roadmask) > 0
px = im.load()
wat = np.asarray(water)
for y in range(H):
    for x in range(W):
        if rm[y, x]:
            if wat[y, x] or river[y, x] or (lake[y, x] and not isle[y, x]):   # 橋
                px[x, y] = hexc('#8a5a2e') + (255,) if (x + y) % 3 else hexc('#c9935a') + (255,)
            else:
                px[x, y] = hexc('#f0d890') + (255,) if (x * 3 + y * 5) % 7 else hexc('#c9a760') + (255,)
rm_d = dist(rm, 7)

# ---------- スタンプ ----------
def tree(x, y, kind=0):
    if kind == 0:
        d.ellipse([x - 4, y - 9, x + 4, y - 1], fill='#2f8f3a', outline='#1c4f26')
        d.line([x - 2, y - 7, x, y - 8], fill='#6fd060'); d.point((x - 3, y - 6), fill='#6fd060')
        d.rectangle([x - 1, y - 1, x, y + 1], fill='#6b4423')
    elif kind == 1:   # はり葉樹
        d.polygon([(x, y - 11), (x - 4, y - 1), (x + 4, y - 1)], fill='#2a7a4a', outline='#163f2a')
        d.line([x, y - 9, x - 2, y - 4], fill='#4fae6c')
        d.rectangle([x - 1, y - 1, x, y + 1], fill='#5a3a20')
    else:            # 花の木
        d.ellipse([x - 4, y - 9, x + 4, y - 1], fill='#f29ac0', outline='#9c3f6c')
        d.point((x - 2, y - 7), fill='#ffd0e4'); d.point((x + 1, y - 5), fill='#ffd0e4'); d.point((x - 1, y - 4), fill='#ffe98a')
        d.rectangle([x - 1, y - 1, x, y + 1], fill='#6b4423')

def mountain(x, y, s, snow=True, lava=False):
    h = int(s * 1.25)
    d.polygon([(x, y - h), (x - s, y), (x + s, y)], fill='#8d90aa', outline='#34364a')
    d.polygon([(x, y - h + 1), (x + s - 2, y - 1), (x + 1, y - 1)], fill='#676a86')
    if snow:
        k = max(2, s // 3)
        d.polygon([(x, y - h + 1), (x - k, y - h + k * 1.3 + 1), (x - k // 2, y - h + k), (x, y - h + k * 1.3 + 1), (x + k // 2, y - h + k), (x + k, y - h + k * 1.3 + 1)], fill='#f6f8ff')
    d.line([(x, y - h), (x - s, y)], fill='#34364a'); d.line([(x, y - h), (x + s, y)], fill='#34364a')

def hill(x, y, c='#74bf4e', o='#3d7a30'):
    d.pieslice([x - 6, y - 5, x + 6, y + 5], 180, 360, fill=c, outline=o)
    d.line([x - 3, y - 3, x - 1, y - 4], fill='#a8e684')

def rockp(x, y, c='#a58c5c', o='#6a5636'):
    d.polygon([(x - 3, y), (x - 2, y - 3), (x + 1, y - 4), (x + 3, y - 1), (x + 3, y)], fill=c, outline=o)

def crystal(x, y, c):
    d.polygon([(x, y - 7), (x - 2, y - 3), (x - 2, y), (x + 2, y), (x + 2, y - 3)], fill=c, outline='#4a5a70')
    d.line([x - 1, y - 4, x - 1, y - 1], fill='#ffffff')
    d.polygon([(x + 3, y - 4), (x + 2, y - 1), (x + 2, y), (x + 5, y), (x + 5, y - 2)], fill=c, outline='#4a5a70')

def pool(x, y, c):
    d.ellipse([x - 4, y - 2, x + 4, y + 2], fill=c, outline='#6a5636')
    d.point((x - 2, y - 1), fill='#ffffff'); d.point((x + 1, y - 4), fill=c); d.point((x + 2, y - 6), fill=c)

def cactus(x, y):
    d.rectangle([x - 1, y - 7, x + 1, y], fill='#5fae4a', outline='#2a5a2a')
    d.line([x - 3, y - 4, x - 3, y - 2], fill='#2a5a2a'); d.point((x - 2, y - 2), fill='#2a5a2a')
    d.line([x + 3, y - 5, x + 3, y - 3], fill='#2a5a2a'); d.point((x + 2, y - 3), fill='#2a5a2a')

def house(x, y, roof='#d8503c'):
    d.rectangle([x - 3, y - 4, x + 3, y], fill='#f6ead0', outline='#4a3424')
    d.polygon([(x - 5, y - 4), (x, y - 9), (x + 5, y - 4)], fill=roof, outline='#4a3424')
    d.rectangle([x - 1, y - 2, x, y], fill='#7a4a28')

KEEP = []      # ランドマークの まわりは あけておく
def free(x, y, r=0):
    if not (0 <= x < W and 0 <= y < H): return False
    if not land[int(y), int(x)] or dw[int(y), int(x)] <= 2: return False
    if rm_d[int(y), int(x)] <= 4: return False
    for (kx, ky, kr) in KEEP:
        if (x - kx) ** 2 + (y - ky) ** 2 < (kr + r) ** 2: return False
    return True

LM = {'lab': (58, 200), 'b1': (40, 82), 'b2': (80, 118), 'b3': (38, 147), 'e1': (146, 48), 'e2': (212, 80), 'e3': (176, 96),
      'c1': (152, 182), 'c2': (206, 178), 'c3': (172, 222), 'maou': (122, 136)}
for k, (x, y) in LM.items(): KEEP.append((x, y, 13))
for k, (x, y) in POS.items(): KEEP.append((x, y, 6))

stamps = []    # (y, 関数) … 上から じゅんに かさねる
for gy in range(30, 262, 7):
    for gx in range(8, 236, 8):
        x = gx + rnd.randint(-2, 2) + (4 if (gy // 7) % 2 else 0); y = gy + rnd.randint(-2, 2)
        if not free(x, y): continue
        r = reg[y, x]; t = rnd.random()
        if r == 0:
            if t < .80: stamps.append((y, lambda x=x, y=y, k=(1 if rnd.random() < .22 else 2 if rnd.random() < .06 else 0): tree(x, y, k)))
        elif r == 1:
            if t < .40: stamps.append((y, lambda x=x, y=y, s=rnd.choice([6, 7, 8, 9]): mountain(x, y, s, s >= 7)))
            elif t < .50: stamps.append((y, lambda x=x, y=y: rockp(x, y, '#8a8ea6', '#474a60')))
            elif t < .56: stamps.append((y, lambda x=x, y=y: tree(x, y, 1)))
        elif r == 2:
            if t < .14: stamps.append((y, lambda x=x, y=y: rockp(x, y)))
            elif t < .24: stamps.append((y, lambda x=x, y=y, c=rnd.choice(['#9fe3ff', '#ffb0e0', '#c8ff9a']): crystal(x, y, c)))
            elif t < .34: stamps.append((y, lambda x=x, y=y, c=rnd.choice(['#7ae05a', '#b06aff', '#4fd0e8', '#ff8a4a']): pool(x, y, c)))
            elif t < .40: stamps.append((y, lambda x=x, y=y: cactus(x, y)))
        elif r == 3:
            if t < .10: stamps.append((y, lambda x=x, y=y: tree(x, y, 0)))
            elif t < .17: stamps.append((y, lambda x=x, y=y: hill(x, y)))
# 研究所の まわりの 村
for (x, y, c) in [(74, 204, '#d8503c'), (44, 206, '#3f7fd0'), (70, 224, '#e0a030'), (46, 226, '#d8503c')]:
    stamps.append((y, lambda x=x, y=y, c=c: house(x, y, c)))
for y, fn in sorted(stamps, key=lambda s: s[0]): fn()

# 花ばたけ（こん虫の原っぱ）
for i in range(70):
    x = 80 + rnd.randint(-17, 17); y = 124 + rnd.randint(-13, 15)
    if land[y, x] and rm_d[y, x] > 1 and (x - 80) ** 2 + (y - 118) ** 2 > 60:
        px[x, y] = hexc(rnd.choice(['#ffe24a', '#ff8fb8', '#ffffff', '#ff6a5a', '#c49bff'])) + (255,)

# ---------- ランドマーク ----------
def lm_lab(x, y):
    d.rectangle([x - 9, y - 7, x + 9, y + 4], fill='#f4f4fa', outline=OUT)
    d.pieslice([x - 7, y - 16, x + 7, y - 1], 180, 360, fill='#4a8fe0', outline=OUT)
    d.line([x - 4, y - 12, x - 1, y - 14], fill='#a8d0ff')
    d.rectangle([x - 1, y - 2, x + 1, y + 4], fill='#7a4a28', outline=OUT)
    d.rectangle([x - 7, y - 4, x - 4, y - 1], fill='#8fd3f4', outline=OUT); d.rectangle([x + 4, y - 4, x + 7, y - 1], fill='#8fd3f4', outline=OUT)
    d.line([x, y - 16, x, y - 21], fill=OUT); d.polygon([(x + 1, y - 21), (x + 6, y - 19), (x + 1, y - 17)], fill='#e0452c')

def lm_b1(x, y):   # 大きな木
    d.rectangle([x - 2, y - 2, x + 2, y + 5], fill='#7a4f2a', outline='#3c2616')
    d.ellipse([x - 11, y - 14, x + 11, y + 1], fill='#3fae48', outline='#1c4f26')
    d.ellipse([x - 8, y - 12, x - 1, y - 6], fill='#74d868')
    for (fx, fy) in [(-6, -3), (3, -10), (7, -4), (-1, -6), (5, -1)]:
        d.point((x + fx, y + fy), fill='#ff9ac4'); d.point((x + fx + 1, y + fy), fill='#ffe24a')

def lm_b2(x, y):   # ひまわりと ちょうちょ
    d.line([x, y - 4, x, y + 5], fill='#2f7a2c', width=2)
    d.polygon([(x - 1, y + 1), (x - 6, y - 1), (x - 2, y + 3)], fill='#4fae48', outline='#1c4f26')
    d.ellipse([x - 7, y - 13, x + 7, y + 1], fill='#ffd21a', outline='#8a5a10')
    d.ellipse([x - 3, y - 9, x + 3, y - 3], fill='#7a4a1a', outline='#4a2a0a')
    for (bx, by, c) in [(x + 11, y - 12, '#ffffff'), (x - 12, y - 6, '#9fd0ff')]:
        d.polygon([(bx, by), (bx - 3, by - 3), (bx - 3, by + 2)], fill=c, outline='#3a3a4a'); d.polygon([(bx, by), (bx + 3, by - 3), (bx + 3, by + 2)], fill=c, outline='#3a3a4a')

def lm_b3(x, y):   # どうくつ
    d.pieslice([x - 12, y - 13, x + 12, y + 15], 180, 360, fill='#8a8f7a', outline=OUT)
    d.line([x - 7, y - 7, x - 3, y - 10], fill='#b6bba4'); d.line([x + 4, y - 9, x + 8, y - 4], fill='#6a6f5c')
    d.pieslice([x - 5, y - 6, x + 5, y + 8], 180, 360, fill='#16121e', outline=OUT)
    d.point((x - 2, y - 2), fill='#9fe3ff'); d.point((x + 2, y - 3), fill='#9fe3ff')
    d.ellipse([x - 13, y - 3, x - 8, y + 1], fill='#4c9e3c', outline='#1c4f26'); d.ellipse([x + 8, y - 3, x + 13, y + 1], fill='#4c9e3c', outline='#1c4f26')

def lm_e1(x, y):   # 天文台
    d.pieslice([x - 13, y - 4, x + 13, y + 12], 180, 360, fill='#7d86b8', outline=OUT)
    d.rectangle([x - 5, y - 7, x + 5, y + 1], fill='#eef0fa', outline=OUT)
    d.pieslice([x - 6, y - 14, x + 6, y - 1], 180, 360, fill='#c8d0ea', outline=OUT)
    d.line([x + 1, y - 13, x + 3, y - 8], fill='#2a2a40', width=2)
    d.line([x + 3, y - 12, x + 9, y - 18], fill='#eef0fa', width=2); d.line([x + 3, y - 12, x + 9, y - 18], fill=OUT)
    d.rectangle([x - 1, y - 3, x + 1, y + 1], fill='#5a4a7a')
    for (sx, sy) in [(x - 11, y - 15), (x + 13, y - 11), (x - 4, y - 20)]:
        d.line([sx - 1, sy, sx + 1, sy], fill='#fff6a0'); d.line([sx, sy - 1, sx, sy + 1], fill='#fff6a0')

def lm_e2(x, y):   # 灯台と あらし
    d.polygon([(x - 8, y + 4), (x - 5, y - 1), (x + 5, y - 1), (x + 8, y + 4)], fill='#6f7388', outline=OUT)
    d.polygon([(x - 3, y), (x - 2, y - 13), (x + 2, y - 13), (x + 3, y)], fill='#f4f4fa', outline=OUT)
    d.line([x - 2, y - 9, x + 2, y - 9], fill='#e0452c'); d.line([x - 2, y - 8, x + 2, y - 8], fill='#e0452c'); d.line([x - 3, y - 3, x + 3, y - 3], fill='#e0452c')
    d.rectangle([x - 2, y - 16, x + 2, y - 13], fill='#ffe24a', outline=OUT)
    d.polygon([(x - 3, y - 16), (x, y - 19), (x + 3, y - 16)], fill='#e0452c', outline=OUT)
    cx, cy = x + 6, y - 24
    d.ellipse([cx - 9, cy - 3, cx + 1, cy + 4], fill='#4a4f66', outline='#23262e'); d.ellipse([cx - 3, cy - 6, cx + 8, cy + 4], fill='#5b6078', outline='#23262e')
    d.rectangle([cx - 6, cy, cx + 5, cy + 3], fill='#4a4f66')
    d.line([(cx, cy + 4), (cx - 2, cy + 8), (cx + 1, cy + 8), (cx - 1, cy + 12)], fill='#ffe24a')

def lm_e3(x, y):   # 火山
    d.polygon([(x - 14, y + 5), (x - 5, y - 12), (x + 5, y - 12), (x + 14, y + 5)], fill='#7a5a4a', outline=OUT)
    d.polygon([(x + 1, y - 11), (x + 5, y - 11), (x + 12, y + 4), (x + 4, y + 4)], fill='#5c4236')
    d.polygon([(x - 5, y - 12), (x + 5, y - 12), (x + 3, y - 9), (x, y - 6), (x - 2, y - 9)], fill='#ff7a1a', outline='#a02a10')
    d.line([x - 1, y - 6, x - 3, y + 1], fill='#ff9a2a'); d.line([x + 2, y - 8, x + 5, y - 2], fill='#ffb84a')
    d.ellipse([x - 3, y - 19, x + 3, y - 14], fill='#c9c9d6', outline='#77778a'); d.ellipse([x + 1, y - 24, x + 8, y - 18], fill='#dedee8', outline='#77778a')

def lm_c1(x, y):   # 水よう液の 実験室
    d.rectangle([x - 10, y - 6, x + 10, y + 5], fill='#e8eef6', outline=OUT)
    d.polygon([(x - 12, y - 6), (x - 8, y - 11), (x + 8, y - 11), (x + 12, y - 6)], fill='#3fa7a0', outline=OUT)
    d.rectangle([x - 2, y - 1, x + 1, y + 5], fill='#4a6a8a', outline=OUT)
    d.rectangle([x + 4, y - 3, x + 8, y + 1], fill='#9fe3ff', outline=OUT); d.rectangle([x - 8, y - 3, x - 5, y + 1], fill='#9fe3ff', outline=OUT)
    fx, fy = x + 5, y - 16     # 屋根の フラスコ
    d.polygon([(fx - 1, fy - 5), (fx + 1, fy - 5), (fx + 1, fy - 2), (fx + 4, fy + 4), (fx - 4, fy + 4), (fx - 1, fy - 2)], fill='#eaf6ff', outline=OUT)
    d.polygon([(fx - 2, fy + 1), (fx + 2, fy + 1), (fx + 3, fy + 3), (fx - 3, fy + 3)], fill='#4fd0e8')
    d.point((x - 6, y - 15), fill='#bff3ff'); d.point((x - 4, y - 18), fill='#bff3ff')

def lm_c2(x, y):   # ほのおの間
    d.rectangle([x - 9, y - 5, x + 9, y + 5], fill='#c8503c', outline=OUT)
    for cx in (x - 6, x, x + 6): d.rectangle([cx - 1, y - 4, cx + 1, y + 4], fill='#f0d8b0', outline='#7a3020')
    d.polygon([(x - 12, y - 5), (x, y - 12), (x + 12, y - 5)], fill='#8a2a20', outline=OUT)
    d.rectangle([x - 1, y, x + 1, y + 5], fill='#2a1a1a')
    d.polygon([(x, y - 22), (x - 4, y - 15), (x - 2, y - 12), (x + 2, y - 12), (x + 4, y - 15)], fill='#ff7a1a', outline='#a02a10')
    d.polygon([(x, y - 18), (x - 1, y - 14), (x + 1, y - 14)], fill='#ffe24a')

def lm_c3(x, y):   # 器具の塔（メスシリンダーの 形）
    d.rectangle([x - 5, y - 20, x + 5, y + 4], fill='#dfe9f2', outline=OUT)
    d.rectangle([x - 4, y - 8, x + 4, y + 3], fill='#7ad0f0')
    for i, yy_ in enumerate(range(y - 17, y + 2, 3)): d.line([x + 1 if i % 2 else x - 1, yy_, x + 4, yy_], fill='#4a5a70')
    d.rectangle([x - 7, y + 4, x + 7, y + 6], fill='#8a94a6', outline=OUT)
    d.rectangle([x - 6, y - 22, x + 6, y - 20], fill='#8a94a6', outline=OUT)
    d.line([x - 6, y - 23, x - 9, y - 25], fill=OUT)
    d.line([x, y - 22, x, y - 28], fill=OUT); d.polygon([(x + 1, y - 28), (x + 6, y - 26), (x + 1, y - 24)], fill='#ffd21a')
    d.rectangle([x - 1, y, x + 1, y + 4], fill='#4a5a70')

def lm_maou(x, y):  # うちゅうの はて
    d.ellipse([x - 8, y - 6, x + 8, y + 6], fill='#12081e', outline='#b06aff')
    d.arc([x - 6, y - 4, x + 6, y + 4], 20, 200, fill='#7a3ad0'); d.arc([x - 4, y - 3, x + 4, y + 3], 200, 380, fill='#d0a0ff')
    d.ellipse([x - 1, y - 1, x + 1, y + 1], fill='#000000')
    for (sx, sy) in [(x - 10, y - 8), (x + 10, y - 7), (x + 11, y + 6)]: d.point((sx, sy), fill='#ffffff')

lm_b1(*LM['b1']); lm_b3(*LM['b3']); lm_b2(*LM['b2']); lm_e1(*LM['e1']); lm_e3(*LM['e3']); lm_e2(*LM['e2'])
lm_maou(*LM['maou']); lm_c1(*LM['c1']); lm_c2(*LM['c2']); lm_lab(*LM['lab']); lm_c3(*LM['c3'])

# ---------- 海の かざり ----------
def wave(x, y):
    d.line([x, y, x + 1, y - 1], fill='#9fd6fa'); d.line([x + 2, y - 1, x + 3, y], fill='#9fd6fa'); d.point((x + 4, y - 1), fill='#9fd6fa')
for i in range(260):
    x = rnd.randint(2, W - 7); y = rnd.randint(3, H - 3)
    if dl[y, x] >= 6 and dl[y, min(W - 1, x + 4)] >= 6: wave(x, y)
def ship(x, y):
    d.polygon([(x - 6, y), (x + 6, y), (x + 4, y + 3), (x - 4, y + 3)], fill='#8a5a2e', outline='#3c2616')
    d.line([x, y, x, y - 9], fill='#3c2616')
    d.polygon([(x + 1, y - 9), (x + 6, y - 2), (x + 1, y - 2)], fill='#ffffff', outline='#8a94a6')
    d.polygon([(x - 1, y - 7), (x - 5, y - 2), (x - 1, y - 2)], fill='#f0f0f6', outline='#8a94a6')
    d.line([x - 7, y + 4, x + 7, y + 4], fill='#dff2ff')
ship(204, 258)
def compass(x, y):
    d.ellipse([x - 8, y - 8, x + 8, y + 8], fill='#f6ecc8', outline='#6a5636')
    d.polygon([(x, y - 7), (x - 2, y), (x + 2, y)], fill='#e0452c'); d.polygon([(x, y + 7), (x - 2, y), (x + 2, y)], fill='#4a5a70')
    d.polygon([(x - 7, y), (x, y - 2), (x, y + 2)], fill='#8a94a6'); d.polygon([(x + 7, y), (x, y - 2), (x, y + 2)], fill='#8a94a6')
    d.point((x, y), fill='#23262e')
compass(18, 16)
def cloud(x, y):
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    for (ox, oy, r) in [(0, 0, 6), (7, -2, 7), (15, 0, 6), (8, 2, 6)]:
        sd.ellipse([x + ox - r + 3, y + oy - r + 5, x + ox + r + 3, y + oy + r + 5], fill=(20, 40, 90, 60))
    for (ox, oy, r) in [(0, 0, 6), (7, -2, 7), (15, 0, 6), (8, 2, 6)]:
        sd.ellipse([x + ox - r, y + oy - r, x + ox + r, y + oy + r], fill=(255, 255, 255, 235))
    sd.line([x - 2, y + 5, x + 17, y + 5], fill=(214, 228, 244, 235))
    im.alpha_composite(sh)
cloud(196, 20); cloud(6, 128)
d = ImageDraw.Draw(im)

# 仕上げ：色数を おさえて 小さくする
out = im.convert('RGB').quantize(colors=96, method=Image.MEDIANCUT, dither=Image.NONE)
out.save('map_w_new.png', optimize=True)
im.resize((W * 3, H * 3), Image.NEAREST).save('map_new_big.png')
json.dump({'pos': {k: [round(x / W * 100, 1), round(y / H * 100, 1)] for k, (x, y) in POS.items()}, 'roads': ROADS,
           'lm': {k: [round(x / W * 100, 1), round(y / H * 100, 1)] for k, (x, y) in LM.items()}}, open('mapdata.json', 'w'))
import os; print(os.path.getsize('map_w_new.png'))
