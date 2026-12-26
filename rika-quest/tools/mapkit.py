# 理科クエスト：歩く地図を えがく 道具（絵と「通れる・通れない」を 同じ データから 作る）
import random, math, json, os
import numpy as np
from PIL import Image, ImageDraw
T = 16
OUT = '#2a2a34'
def hexc(h, a=255):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)

class Map:
    def __init__(s, id, name, cols, rows, pal=('#74c452', '#5fae42', '#92dc6e'), seed=1, solid=False):
        s.id, s.name, s.c, s.r = id, name, cols, rows; s.W, s.H = cols * T, rows * T
        s.rnd = random.Random(seed); s.pal = pal
        s.im = Image.new('RGBA', (s.W, s.H), hexc(pal[0])); s.d = ImageDraw.Draw(s.im, 'RGBA')
        s.speck(0, 0, cols - 1, rows - 1, pal[1], pal[2], .022)
        s.solid = np.full((rows, cols), solid, bool); s.res = np.zeros((rows, cols), bool)
        s.ents = []; s.q = []; s.spawn = {}; s.fx = ''; s.bgm = 'field'; s.dark = 0
    # ----- 基本 -----
    def speck(s, x0, y0, x1, y1, dk, lt, dens=.02):
        px = s.im.load()
        for _ in range(int((x1 - x0 + 1) * (y1 - y0 + 1) * T * T * dens)):
            x = s.rnd.randrange(x0 * T, (x1 + 1) * T); y = s.rnd.randrange(y0 * T, (y1 + 1) * T)
            c = hexc(dk if s.rnd.random() < .6 else lt); px[x, y] = c
            if s.rnd.random() < .5 and x + 1 < s.W: px[x + 1, y] = c
    def block(s, x0, y0, x1=None, y1=None, v=True):
        x1 = x0 if x1 is None else x1; y1 = y0 if y1 is None else y1
        s.solid[max(0, y0):y1 + 1, max(0, x0):x1 + 1] = v; s.res[max(0, y0):y1 + 1, max(0, x0):x1 + 1] = True
    def keep(s, x0, y0, x1=None, y1=None):
        x1 = x0 if x1 is None else x1; y1 = y0 if y1 is None else y1; s.res[max(0, y0):y1 + 1, max(0, x0):x1 + 1] = True
    def later(s, ybottom, fn): s.q.append((ybottom, len(s.q), fn))
    def ent(s, t, x, y, **kw):
        e = dict(t=t, x=x, y=y); e.update(kw); s.ents.append(e); s.keep(x, y); return e
    def mask_paint(s, m, base, edge, speck, p=.06):
        px = s.im.load(); H, W = m.shape
        ys, xs = np.nonzero(m)
        for y, x in zip(ys, xs):
            e = (x == 0 or not m[y, x - 1]) or (x == W - 1 or not m[y, x + 1]) or (y == 0 or not m[y - 1, x]) or (y == H - 1 or not m[y + 1, x])
            px[int(x), int(y)] = hexc(edge) if e else (hexc(speck) if s.rnd.random() < p else hexc(base))
    def rmask(s, rects, inset=0):
        m = np.zeros((s.H, s.W), bool)
        for (x0, y0, x1, y1) in rects: m[y0 * T + inset:(y1 + 1) * T - inset, x0 * T + inset:(x1 + 1) * T - inset] = True
        return m
    def soften(s, m):       # かどを すこし 丸く
        o = m.copy(); n = m.astype(int); cnt = np.zeros_like(n)
        cnt[1:, :] += n[:-1, :]; cnt[:-1, :] += n[1:, :]; cnt[:, 1:] += n[:, :-1]; cnt[:, :-1] += n[:, 1:]
        o[m & (cnt <= 2)] = False; return o
    # ----- 地面 -----
    def path(s, rects, col=('#ecd898', '#c4a460', '#d8c080'), inset=1):
        s.mask_paint(s.soften(s.rmask(rects, inset)), *col)
        for (x0, y0, x1, y1) in rects: s.block(x0, y0, x1, y1, False)
    def floor(s, rects, col=None, tile=None):   # どうくつ・たてものの中：ゆかを ほる
        for (x0, y0, x1, y1) in rects:
            s.solid[y0:y1 + 1, x0:x1 + 1] = False
            if col: s.d.rectangle([x0 * T, y0 * T, (x1 + 1) * T - 1, (y1 + 1) * T - 1], fill=col[0]); s.speck(x0, y0, x1, y1, col[1], col[2], .02)
            if tile:
                for y in range(y0, y1 + 1):
                    for x in range(x0, x1 + 1):
                        c = tile[(x + y) % 2]; s.d.rectangle([x * T, y * T, x * T + T - 1, y * T + T - 1], fill=c); s.d.line([x * T, y * T + T - 1, x * T + T - 1, y * T + T - 1], fill=tile[2]); s.d.line([x * T + T - 1, y * T, x * T + T - 1, y * T + T - 1], fill=tile[2])
    def walls(s, top, face, edge, face_h=1):     # かべ（solid の ところ）を えがく
        d = s.d
        for y in range(s.r):
            for x in range(s.c):
                if not s.solid[y, x] or s.res[y, x]: continue
                d.rectangle([x * T, y * T, x * T + T - 1, y * T + T - 1], fill=top[0])
                if s.rnd.random() < .5: d.point((x * T + s.rnd.randrange(T), y * T + s.rnd.randrange(T)), fill=top[1])
                if s.rnd.random() < .3: d.line([x * T + 3, y * T + 5, x * T + 6, y * T + 4], fill=top[2])
        for y in range(s.r - 1):
            for x in range(s.c):
                if s.solid[y, x] and not s.res[y, x] and not s.solid[y + 1, x]:
                    d.rectangle([x * T, y * T, x * T + T - 1, y * T + T - 1], fill=face[0])
                    d.line([x * T, y * T, x * T + T - 1, y * T], fill=edge); d.line([x * T, y * T + T - 1, x * T + T - 1, y * T + T - 1], fill=face[2])
                    for k in range(3): d.line([x * T + 2 + k * 5, y * T + 4 + (k % 2) * 4, x * T + 5 + k * 5, y * T + 4 + (k % 2) * 4], fill=face[1])
    def water(s, shape, col=('#4aa3e6', '#8fd0f6', '#7cc4f2'), block=True):
        yy, xx = np.mgrid[0:s.H, 0:s.W]; m = np.zeros((s.H, s.W), bool)
        for sh in shape:
            if sh[0] == 'e': _, cx, cy, rx, ry = sh; m |= ((xx - cx * T) / (rx * T)) ** 2 + ((yy - cy * T) / (ry * T)) ** 2 < 1
            elif sh[0] == 'r': _, x0, y0, x1, y1 = sh; m[y0 * T:(y1 + 1) * T, x0 * T:(x1 + 1) * T] = True
            elif sh[0] == 'h': _, x0, x1, cy, amp, per, hw = sh; m |= (np.abs(yy - (cy * T + amp * np.sin(xx / per))) < hw) & (xx >= x0 * T) & (xx < (x1 + 1) * T)
            elif sh[0] == 'v': _, y0, y1, cx, amp, per, hw = sh; m |= (np.abs(xx - (cx * T + amp * np.sin(yy / per))) < hw) & (yy >= y0 * T) & (yy < (y1 + 1) * T)
        s.mask_paint(m, *col, p=.04)
        for cy in range(s.r):
            for cx in range(s.c):
                if m[cy * T + 4:cy * T + 12, cx * T + 4:cx * T + 12].mean() > .5:
                    if block: s.solid[cy, cx] = True
                    s.res[cy, cx] = True
        return m
    def bridge(s, x0, y0, x1, y1, vert=True):
        d = s.d; d.rectangle([x0 * T, y0 * T - 1, (x1 + 1) * T - 1, (y1 + 1) * T], fill='#b98a50', outline='#5a3a1a')
        if vert:
            for y in range(y0 * T + 2, (y1 + 1) * T, 4): d.line([x0 * T + 1, y, (x1 + 1) * T - 2, y], fill='#8a6234')
        else:
            for x in range(x0 * T + 2, (x1 + 1) * T, 4): d.line([x, y0 * T, x, (y1 + 1) * T - 1], fill='#8a6234')
        s.block(x0, y0, x1, y1, False)
    # ----- 木・草・石 -----
    def _tree(s, x, y, c):
        d = s.d; d.ellipse([x - 5, y + 9, x + 5, y + 14], fill=(0, 0, 0, 60)); d.rectangle([x - 2, y + 4, x + 1, y + 12], fill='#7a4f2a', outline='#3c2616')
        d.ellipse([x - 9, y - 12, x + 8, y + 6], fill=c[0], outline=c[3]); d.ellipse([x - 7, y - 11, x + 3, y - 1], fill=c[1]); d.ellipse([x - 5, y - 10, x - 1, y - 6], fill=c[2])
    def _pine(s, x, y, c):
        d = s.d; d.ellipse([x - 5, y + 9, x + 5, y + 14], fill=(0, 0, 0, 60)); d.rectangle([x - 1, y + 6, x, y + 12], fill='#5a3a20')
        for (w, yy) in [(4, -12), (6, -6), (8, 0)]:
            d.polygon([(x, y + yy - 6), (x - w, y + yy + 6), (x + w, y + yy + 6)], fill=c[0], outline=c[3]); d.line([x - 1, y + yy - 3, x - w + 2, y + yy + 4], fill=c[1])
    TREE = ('#2f8f3a', '#4fb24a', '#7fd868', '#1c5a2a'); PINE = ('#246f44', '#46a868', '#46a868', '#123a26')
    def tree(s, cx, cy, kind='t', col=None):
        if not (0 <= cx < s.c and 0 <= cy < s.r): return
        x, y = cx * T + 8 + s.rnd.randint(-1, 1), cy * T + 3
        fn = s._pine if kind == 'p' else s._tree; c = col or (s.PINE if kind == 'p' else s.TREE)
        s.later(y + 13, lambda: fn(x, y, c)); s.block(cx, cy)
        if cy > 0: s.block(cx, cy - 1)
    def forest(s, cells, dens=.9, pine=.25, col=None, pcol=None):
        for (cx, cy) in cells:
            if not s.res[cy, cx] and (cy == 0 or not s.res[cy - 1, cx] or s.solid[cy - 1, cx]) and s.rnd.random() < dens:
                k = 'p' if s.rnd.random() < pine else 't'; s.tree(cx, cy, k, pcol if k == 'p' else col)
    def border(s, th=2, gaps=(), **kw):
        cells = [(x, y) for y in range(s.r) for x in range(s.c) if (x < th or x >= s.c - th or y < th or y >= s.r - th) and (x, y) not in gaps]
        for (x, y) in cells:
            if not s.res[y, x]: s.solid[y, x] = True
        s.forest(cells, 1, **kw)
    def fill_free(s, dens, fn, margin=0):       # あいている マスに ちらす
        for cy in range(margin, s.r - margin):
            for cx in range(margin, s.c - margin):
                if not s.res[cy, cx] and not s.solid[cy, cx] and s.rnd.random() < dens: fn(cx, cy)
    def flower(s, cx, cy, cols=('#ff8fb8', '#ffffff', '#ffe24a', '#ff6a5a', '#c49bff'), n=3):
        for _ in range(n):
            x, y = cx * T + s.rnd.randrange(2, 14), cy * T + s.rnd.randrange(3, 14); c = s.rnd.choice(cols)
            s.d.point([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], fill=c); s.d.point((x, y), fill='#ffe24a' if c != '#ffe24a' else '#ff8a2a'); s.d.point((x, y + 2), fill='#2f7a2c')
    def tuft(s, cx, cy, col='#3f8a34'):
        x, y = cx * T + s.rnd.randrange(3, 12), cy * T + s.rnd.randrange(6, 14)
        s.d.line([x, y, x - 1, y - 3], fill=col); s.d.line([x + 1, y, x + 1, y - 4], fill=col); s.d.line([x + 2, y, x + 4, y - 3], fill=col)
    def tallgrass(s, cx, cy, col=('#4c9e3c', '#3f8a34', '#7fd060')):
        x, y = cx * T, cy * T
        for i in range(4):
            for j in range(3):
                px_, py_ = x + 2 + i * 4 + (j % 2) * 2, y + 5 + j * 4
                s.d.line([px_, py_ + 3, px_, py_], fill=col[1]); s.d.line([px_ + 1, py_ + 3, px_ + 2, py_ + 1], fill=col[0]); s.d.point((px_, py_ - 1), fill=col[2])
        s.keep(cx, cy)
    def rock(s, cx, cy, col=('#9a9ea8', '#6c7080', '#c4c8d0'), big=False):
        x, y = cx * T + 8, cy * T + 13; r = 7 if big else 5
        def f():
            s.d.ellipse([x - r - 1, y - 2, x + r + 1, y + 2], fill=(0, 0, 0, 60))
            s.d.polygon([(x - r, y), (x - r + 1, y - r), (x - 1, y - r - 4), (x + r - 1, y - r), (x + r, y)], fill=col[0], outline=OUT)
            s.d.polygon([(x, y - r - 2), (x + r - 2, y - r + 1), (x + r - 1, y - 1), (x + 1, y - 1)], fill=col[1]); s.d.line([x - r + 2, y - r + 1, x - 2, y - r - 1], fill=col[2])
        s.later(y, f); s.block(cx, cy)
    def pebble(s, cx, cy, col=('#a8a8b4', '#70707c')):
        x, y = cx * T + s.rnd.randrange(3, 12), cy * T + s.rnd.randrange(5, 13); s.d.ellipse([x, y, x + 3, y + 2], fill=col[0], outline=col[1])
    def stump(s, cx, cy):
        x, y = cx * T + 8, cy * T + 12
        s.later(y, lambda: (s.d.rectangle([x - 4, y - 5, x + 4, y], fill='#8a5a30', outline='#3c2616'), s.d.ellipse([x - 5, y - 8, x + 5, y - 3], fill='#d8b078', outline='#3c2616'), s.d.ellipse([x - 2, y - 6, x + 2, y - 5], fill='#b88a50'))); s.block(cx, cy)
    def mushroom(s, cx, cy, col='#e0452c', glow=False):
        x, y = cx * T + s.rnd.randrange(4, 11), cy * T + s.rnd.randrange(8, 13)
        if glow: s.d.ellipse([x - 5, y - 6, x + 5, y + 3], fill=hexc(col, 50))
        s.d.rectangle([x - 1, y - 2, x, y + 1], fill='#f4ecd8'); s.d.pieslice([x - 4, y - 6, x + 3, y + 1], 180, 360, fill=col, outline=OUT); s.d.point((x - 2, y - 4), fill='#ffffff'); s.d.point((x + 1, y - 3), fill='#ffffff')
    def sign(s, cx, cy, text, col='#e8c890'):
        x, y = cx * T + 8, cy * T + 8
        s.later(y + 6, lambda: (s.d.rectangle([x - 1, y - 2, x, y + 6], fill='#7a4f2a'), s.d.rectangle([x - 6, y - 9, x + 6, y - 1], fill=col, outline='#5a3a1a'), s.d.line([x - 3, y - 6, x + 3, y - 6], fill='#5a3a1a'), s.d.line([x - 3, y - 4, x + 1, y - 4], fill='#5a3a1a')))
        s.block(cx, cy); s.ent('sign', cx, cy, text=text)
    def lamp(s, cx, cy):
        x, y = cx * T + 7, cy * T + 14
        s.later(y, lambda: (s.d.ellipse([x - 7, y - 24, x + 9, y - 10], fill=(255, 240, 150, 40)), s.d.rectangle([x, y - 14, x + 1, y], fill='#4a4a5a'), s.d.rectangle([x - 2, y - 19, x + 3, y - 14], fill='#ffe98a', outline=OUT), s.d.point((x, y - 17), fill='#ffffff'))); s.block(cx, cy)
    def fence(s, x0, x1, cy):
        y = cy * T + 5
        def f():
            s.d.line([x0 * T, y + 3, (x1 + 1) * T - 1, y + 3], fill='#e8d8b0'); s.d.line([x0 * T, y + 6, (x1 + 1) * T - 1, y + 6], fill='#c8b088')
            for x in range(x0 * T + 1, (x1 + 1) * T - 1, 5): s.d.rectangle([x, y, x + 1, y + 8], fill='#f4e8c8', outline='#8a6a40')
        s.later(y + 9, f); s.block(x0, cy, x1, cy)
    # ----- たてもの -----
    def house(s, cx, cy, w, h, door, wall='#fbf1dc', roof='#c8503c', style='gable', sign=None, act=None):
        x0, y0, W, H = cx * T, cy * T, w * T, h * T; d = s.d; rh = int(H * .46); dc = cx + door
        def f():
            d.rectangle([x0 + 2, y0 + H - 4, x0 + W - 1, y0 + H + 2], fill=(0, 0, 0, 55))
            d.rectangle([x0 + 1, y0 + rh - 2, x0 + W - 2, y0 + H - 2], fill=wall, outline=OUT)
            d.rectangle([x0 + 2, y0 + H - 8, x0 + W - 3, y0 + H - 3], fill=hexc('#000000', 28))
            rc = hexc(roof); rl = tuple(min(255, v + 46) for v in rc[:3]) + (255,); rd = tuple(max(0, v - 40) for v in rc[:3]) + (255,)
            if style == 'gable':
                d.polygon([(x0 - 2, y0 + rh), (x0 + W // 2, y0 - 2), (x0 + W + 1, y0 + rh)], fill=rc, outline=OUT)
                for k in range(4, rh, 5): d.line([x0 + W // 2 - k * (W // 2 + 2) // rh + 3, y0 + k, x0 + W // 2 + k * (W // 2 + 2) // rh - 3, y0 + k], fill=rd)
                d.line([x0 + 4, y0 + rh - 4, x0 + W // 2, y0 + 2], fill=rl)
            elif style == 'dome':
                d.rectangle([x0 - 1, y0 + rh - 5, x0 + W, y0 + rh], fill='#8a94a6', outline=OUT)
                d.pieslice([x0 + W // 8, y0 - 2, x0 + W - W // 8, y0 + rh * 2 - 6], 180, 360, fill=rc, outline=OUT)
                d.arc([x0 + W // 8 + 5, y0 + 3, x0 + W // 2, y0 + rh + 4], 190, 260, fill=rl, width=2)
                d.rectangle([x0 + W // 2 - 3, y0 + 2, x0 + W // 2 + 2, y0 + rh - 6], fill='#22324a')
                d.line([x0 + W // 2 + 2, y0 + 8, x0 + W // 2 + 14, y0 - 3], fill='#e8e8f0', width=3); d.line([x0 + W // 2 + 2, y0 + 8, x0 + W // 2 + 14, y0 - 3], fill=OUT)
            elif style == 'awning':
                d.polygon([(x0 - 2, y0 + rh - 6), (x0 + 6, y0), (x0 + W - 7, y0), (x0 + W + 1, y0 + rh - 6)], fill=rc, outline=OUT); d.line([x0 + 8, y0 + 3, x0 + W - 9, y0 + 3], fill=rl)
                for i in range(0, W, 8): d.rectangle([x0 + i, y0 + rh - 6, x0 + i + 3, y0 + rh + 1], fill='#e8452c'); d.rectangle([x0 + i + 4, y0 + rh - 6, x0 + i + 7, y0 + rh + 1], fill='#ffffff')
                d.line([x0, y0 + rh - 6, x0 + W - 1, y0 + rh - 6], fill=OUT); d.line([x0, y0 + rh + 2, x0 + W - 1, y0 + rh + 2], fill=OUT)
            elif style == 'flat':
                d.rectangle([x0 - 1, y0 + 2, x0 + W, y0 + rh], fill=rc, outline=OUT); d.line([x0 + 2, y0 + 5, x0 + W - 3, y0 + 5], fill=rl); d.rectangle([x0 - 1, y0 + rh - 3, x0 + W, y0 + rh], fill=rd, outline=OUT)
            elif style == 'tower':
                d.rectangle([x0 + 4, y0 - H // 2, x0 + W - 5, y0 + rh], fill=wall, outline=OUT)
                for k in range(3): d.line([x0 + 4, y0 - H // 2 + 8 + k * 10, x0 + W - 5, y0 - H // 2 + 8 + k * 10], fill=rc)
                d.polygon([(x0 + 1, y0 - H // 2), (x0 + W // 2, y0 - H // 2 - 14), (x0 + W - 2, y0 - H // 2)], fill=rc, outline=OUT)
                d.rectangle([x0 + W // 2 - 4, y0 - H // 2 + 3, x0 + W // 2 + 3, y0 - H // 2 + 9], fill='#ffe98a', outline=OUT)
            dx = dc * T
            d.rectangle([dx + 2, y0 + H - 17, dx + 13, y0 + H - 2], fill='#8a5a30', outline=OUT); d.rectangle([dx + 4, y0 + H - 15, dx + 11, y0 + H - 10], fill='#a8703a'); d.point((dx + 11, y0 + H - 8), fill='#ffe24a')
            for wx in range(cx, cx + w):
                if wx == dc: continue
                d.rectangle([wx * T + 3, y0 + rh + 4, wx * T + 12, y0 + H - 9], fill='#8fd3f4', outline=OUT); d.line([wx * T + 7, y0 + rh + 4, wx * T + 7, y0 + H - 9], fill=OUT); d.line([wx * T + 4, y0 + rh + 6, wx * T + 6, y0 + rh + 6], fill='#ffffff')
            if sign:
                sx, sy = dx + 8, y0 + rh + 1
                d.rectangle([sx - 9, sy - 1, sx + 8, sy + 7], fill='#ffe98a', outline=OUT)
                if sign == 'flask': d.polygon([(sx - 1, sy + 1), (sx, sy + 1), (sx + 3, sy + 6), (sx - 4, sy + 6)], fill='#4fd0e8', outline='#22324a')
                elif sign == 'coin': d.ellipse([sx - 4, sy, sx + 3, sy + 7], fill='#ffb81a', outline='#8a5a10'); d.line([sx - 1, sy + 2, sx - 1, sy + 5], fill='#8a5a10')
                elif sign == 'book': d.rectangle([sx - 5, sy + 1, sx + 4, sy + 6], fill='#5fb84a', outline='#22324a'); d.line([sx - 1, sy + 1, sx - 1, sy + 6], fill='#ffffff')
                elif sign == 'home': d.polygon([(sx - 5, sy + 4), (sx - 1, sy), (sx + 4, sy + 4)], fill='#e0452c'); d.rectangle([sx - 3, sy + 4, sx + 2, sy + 6], fill='#ffffff')
                elif sign == 'bed': d.rectangle([sx - 6, sy + 2, sx + 5, sy + 6], fill='#e0452c', outline='#22324a'); d.rectangle([sx - 6, sy + 1, sx - 3, sy + 4], fill='#ffffff', outline='#22324a')
                elif sign == 'gem': d.polygon([(sx - 1, sy), (sx + 4, sy + 3), (sx - 1, sy + 7), (sx - 6, sy + 3)], fill='#7ad0f0', outline='#22324a'); d.line([sx - 3, sy + 3, sx + 1, sy + 3], fill='#ffffff')
                elif sign == 'star': d.polygon([(sx - 1, sy), (sx + 1, sy + 3), (sx + 4, sy + 3), (sx + 1, sy + 5), (sx + 2, sy + 7), (sx - 1, sy + 6), (sx - 4, sy + 7), (sx - 3, sy + 5), (sx - 6, sy + 3), (sx - 3, sy + 3)], fill='#ff8a2a')
        s.later(y0 + H, f); s.block(cx, cy, cx + w - 1, cy + h - 1)
        if style == 'tower': s.keep(cx, max(0, cy - 2), cx + w - 1, cy)
        if act: s.ent('door', dc, cy + h - 1, act=act)
    def prop(s, cx, cy, w, h, fn, solid=True, **ent):   # 小物（左上マス、はば、高さ、えがく関数(d,x0,y0)）
        x0, y0 = cx * T, cy * T
        s.later(y0 + h * T, lambda: fn(s.d, x0, y0))
        if solid: s.block(cx, cy, cx + w - 1, cy + h - 1)
        else: s.keep(cx, cy, cx + w - 1, cy + h - 1)
    # ----- しあげ -----
    def finish(s, outdir, colors=72):
        for _, _, fn in sorted(s.q, key=lambda q: (q[0], q[1])): fn()
        im = s.im
        if s.dark: im = Image.alpha_composite(im, Image.new('RGBA', im.size, s.dark))
        im.convert('RGB').quantize(colors=colors, method=Image.MEDIANCUT, dither=Image.NONE).save(outdir + 'wm_' + s.id + '.png')
        im.convert('RGB').save(outdir + 'full_' + s.id + '.png')
        # 行けるか たしかめる
        sp = s.spawn['def']; seen = {tuple(sp)}; st = [tuple(sp)]
        dyn = {(e['x'], e['y']) for e in s.ents if e['t'] in ('npc', 'chest', 'sign', 'obs', 'boss', 'door', 'gate', 'sleep', 'srch', 'lock')}
        assert not s.solid[sp[1], sp[0]], (s.id, 'spawn solid', sp)
        while st:
            x, y = st.pop()
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                a, b = x + dx, y + dy
                if 0 <= a < s.c and 0 <= b < s.r and (a, b) not in seen and not s.solid[b, a] and ((a, b) not in dyn or any(e['t'] in ('gate', 'lock') and (e['x'], e['y']) == (a, b) for e in s.ents)): seen.add((a, b)); st.append((a, b))
        for e in s.ents:
            p = (e['x'], e['y'])
            ok = p in seen or any((p[0] + dx, p[1] + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            assert ok, (s.id, 'とどかない', e)
            if e['t'] in ('mon', 'exit', 'obs') and e['t'] != 'obs': assert p in seen, (s.id, 'かべの中', e)
        for k, v in s.spawn.items(): assert tuple(v) in seen, (s.id, 'spawn', k, v)
        return dict(id=s.id, name=s.name, w=s.c, h=s.r, solid=[''.join('#' if v else '.' for v in row) for row in s.solid], ents=s.ents, spawn=s.spawn, fx=s.fx, bgm=s.bgm)
