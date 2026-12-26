# 理科クエスト ver 5.0：歩ける フィールド（サイエンシア）、新しい 町 3つ、家の中 3つ、たからの島
# maps.py から よばれる。絵（out/wm_◯◯.png）と、通れる場所・置いてある物の データを 作る
import json
import numpy as np
from mapkit import *
from maps import MEMO, obs, exits, p_crate, p_urn, p_fountain, p_boat, p_lighthouse, p_oak, p_pillar

# ---------- 場所（フィールドの 上の しるし）。左上の マス。下の 段の 2マスが 入口 ----------
PLACES = [  # id, 名前, x, y, しるしの 絵
    ('town', 'はじまりの町', 13, 38, 'town'), ('b1', '植物の森', 9, 27, 'forest'), ('t1', 'みどりの村', 17, 29, 'village'),
    ('b2', 'こん虫の原っぱ', 16, 17, 'meadow'), ('b3', 'ミクロのどうくつ', 10, 16, 'cave'), ('e1', '星ふる丘', 35, 7, 'hill'),
    ('e3', '大地のだんがい', 45, 15, 'cliff'), ('e2', 'あらしの海', 55, 19, 'storm'), ('t2', 'みなと町 ポルト', 54, 28, 'port'),
    ('t3', 'かがくの都 ラボリア', 46, 33, 'city'), ('c1', '水よう液の実験室', 43, 40, 'lab'), ('c2', 'ほのおの間', 52, 37, 'fire'),
    ('c3', '器具の塔', 47, 43, 'tower'), ('maou', 'うちゅうの はて', 31, 40, 'dark'), ('isle', 'たからの島', 57, 50, 'isle')]
FRONT = {p[0]: (p[2], p[3] + 2) for p in PLACES}
# 道（かどの 点を つなぐ）。J◯ は 分かれ道
J = {'j1': (13, 31), 'j2': (13, 29), 'j3': (13, 19), 'j4': (24, 19), 'j5': (24, 11), 'j6': (35, 11), 'j7': (41, 11), 'j8': (41, 17), 'j9': (45, 21), 'j10': (50, 21), 'j11': (50, 30),
     'j12': (50, 35), 'j13': (46, 38), 'j14': (46, 42), 'j15': (46, 45), 'j16': (50, 39), 'j17': (20, 31), 'j18': (20, 27), 'j19': (45, 27), 'j20': (10, 19)}
ROADS = [('town', 'j1'), ('j1', 'j2'), ('j2', 'b1'), ('j1', 't1'), ('j2', 'j3'), ('j3', 'b2'), ('j3', 'j20'), ('j20', 'b3'), ('b2', 'j4'), ('j4', 'j5'), ('j5', 'j6'), ('j6', 'e1'), ('j6', 'j7'), ('j7', 'j8'), ('j8', 'e3'),
         ('e3', 'j9'), ('j9', 'j10'), ('j10', 'e2x'), ('j10', 'j11'), ('j11', 't2'), ('j11', 'j12'), ('j12', 't3'), ('t3', 'j13'), ('j13', 'j14'), ('j14', 'c1'), ('j14', 'j15'), ('j15', 'c3'), ('j12', 'j16'), ('j16', 'c2'),
         ('t1', 'j17'), ('j17', 'j18'), ('j18', 'j19'), ('j19', 'j9')]
def pt(k):
    if k == 'e2x': return (55, 21)
    return J[k] if k in J else FRONT[k]

# ---------- しるしの 絵（32×32） ----------
def _house(d, x, y, roof, w=12, h=10, wall='#fbf1dc'):
    d.rectangle([x, y + h // 2, x + w, y + h + 4], fill=wall, outline=OUT); d.polygon([(x - 2, y + h // 2), (x + w // 2, y - 2), (x + w + 2, y + h // 2)], fill=roof, outline=OUT); d.rectangle([x + w // 2 - 2, y + h - 1, x + w // 2 + 1, y + h + 4], fill='#8a5a30')
def icon(kind):
    def f(d, x, y):
        d.ellipse([x + 1, y + 24, x + 30, y + 31], fill=(0, 0, 0, 50))
        if kind == 'town': _house(d, x + 1, y + 10, '#c8503c'); _house(d, x + 16, y + 6, '#4a8fe0', 13, 14); d.rectangle([x + 13, y + 22, x + 16, y + 30], fill='#ecd898')
        elif kind == 'village': _house(d, x + 2, y + 12, '#3f9a6a'); _house(d, x + 17, y + 10, '#3f9a6a', 12, 12); d.ellipse([x + 9, y, x + 21, y + 12], fill='#2f8f3a', outline='#1c5a2a'); d.rectangle([x + 14, y + 11, x + 15, y + 16], fill='#7a4f2a')
        elif kind == 'port': _house(d, x + 1, y + 12, '#e0a03a'); d.rectangle([x + 20, y + 4, x + 26, y + 28], fill='#ffffff', outline=OUT); d.rectangle([x + 20, y + 10, x + 26, y + 14], fill='#e0452c'); d.rectangle([x + 19, y, x + 27, y + 4], fill='#ffe98a', outline=OUT); d.polygon([(x + 18, y), (x + 23, y - 5), (x + 28, y)], fill='#e0452c', outline=OUT)
        elif kind == 'city':
            d.rectangle([x + 2, y + 10, x + 11, y + 28], fill='#dfe6ee', outline=OUT); d.pieslice([x + 1, y + 2, x + 12, y + 18], 180, 360, fill='#4a8fe0', outline=OUT)
            d.rectangle([x + 13, y + 2, x + 20, y + 28], fill='#eef2f8', outline=OUT); d.polygon([(x + 12, y + 2), (x + 16, y - 5), (x + 21, y + 2)], fill='#b06aff', outline=OUT)
            d.rectangle([x + 22, y + 13, x + 30, y + 28], fill='#dfe6ee', outline=OUT); d.pieslice([x + 21, y + 6, x + 31, y + 20], 180, 360, fill='#5fd35a', outline=OUT)
            for a, b in [(5, 20), (16, 8), (16, 15), (16, 22), (25, 21)]: d.rectangle([x + a, y + b, x + a + 2, y + b + 3], fill='#ffe98a')
        elif kind == 'forest':
            for a, b, r in [(8, 14, 9), (22, 14, 9), (15, 8, 10)]: d.ellipse([x + a - r, y + b - r, x + a + r, y + b + r], fill='#2f8f3a', outline='#1c5a2a'); d.ellipse([x + a - r + 2, y + b - r + 2, x + a, y + b - 1], fill='#5fc04a')
            d.rectangle([x + 13, y + 18, x + 17, y + 29], fill='#7a4f2a', outline='#3c2616'); d.rectangle([x + 14, y + 23, x + 16, y + 29], fill='#1a1420')
        elif kind == 'meadow':
            d.ellipse([x + 1, y + 10, x + 30, y + 29], fill='#a8e678', outline='#4a9a3a')
            for a, b, c in [(6, 18, '#ff8fb8'), (12, 23, '#ffe24a'), (20, 16, '#ffffff'), (25, 22, '#ff6a5a'), (15, 14, '#c49bff')]: d.rectangle([x + a - 1, y + b - 1, x + a + 1, y + b + 1], fill=c); d.point((x + a, y + b), fill='#ffb81a')
            d.polygon([(x + 16, y + 6), (x + 8, y), (x + 9, y + 9)], fill='#ffb03a', outline=OUT); d.polygon([(x + 16, y + 6), (x + 24, y), (x + 23, y + 9)], fill='#ffb03a', outline=OUT); d.line([x + 16, y + 2, x + 16, y + 10], fill=OUT)
        elif kind == 'cave':
            d.polygon([(x, y + 29), (x + 4, y + 8), (x + 14, y), (x + 26, y + 6), (x + 31, y + 29)], fill='#8a8498', outline=OUT); d.polygon([(x + 6, y + 10), (x + 14, y + 3), (x + 16, y + 12)], fill='#aaa4b8')
            d.pieslice([x + 9, y + 12, x + 23, y + 44], 180, 360, fill='#16121e', outline=OUT); d.point((x + 14, y + 22), fill='#7ad0f0'); d.point((x + 18, y + 24), fill='#b06aff')
        elif kind == 'hill':
            d.pieslice([x - 2, y + 8, x + 33, y + 50], 180, 360, fill='#4a6a9a', outline=OUT); d.pieslice([x + 4, y + 12, x + 22, y + 34], 180, 300, fill='#6a8aba')
            d.polygon([(x + 16, y - 4), (x + 18, y + 2), (x + 24, y + 2), (x + 19, y + 6), (x + 21, y + 12), (x + 16, y + 8), (x + 11, y + 12), (x + 13, y + 6), (x + 8, y + 2), (x + 14, y + 2)], fill='#ffe24a', outline='#8a5a10')
        elif kind == 'cliff':
            d.polygon([(x, y + 29), (x + 8, y + 4), (x + 14, y + 2), (x + 20, y + 4), (x + 31, y + 29)], fill='#a86a4a', outline=OUT)
            for k in range(4): d.line([x + 5 + k, y + 12 + k * 5, x + 27 - k, y + 12 + k * 5], fill='#6a3a2a')
            d.polygon([(x + 11, y + 4), (x + 14, y - 3), (x + 18, y + 4)], fill='#ff7a1a', outline=OUT); d.ellipse([x + 15, y - 9, x + 22, y - 3], fill=hexc('#c8c8d0', 200))
        elif kind == 'storm':
            d.rectangle([x + 12, y + 8, x + 19, y + 28], fill='#ffffff', outline=OUT); d.rectangle([x + 12, y + 15, x + 19, y + 19], fill='#3f7fd0'); d.rectangle([x + 11, y + 3, x + 20, y + 8], fill='#ffe98a', outline=OUT)
            d.ellipse([x, y - 4, x + 14, y + 6], fill='#6a7486', outline=OUT); d.ellipse([x + 16, y - 6, x + 31, y + 5], fill='#5a6474', outline=OUT); d.line([(x + 24, y + 5), (x + 21, y + 11), (x + 25, y + 11), (x + 22, y + 17)], fill='#ffe24a', width=2)
            for k in range(3): d.arc([x + k * 10, y + 24, x + k * 10 + 10, y + 32], 180, 360, fill='#bff3ff')
        elif kind == 'lab':
            d.rectangle([x + 2, y + 12, x + 29, y + 28], fill='#e4eaf2', outline=OUT); d.rectangle([x, y + 8, x + 31, y + 13], fill='#56688c', outline=OUT)
            d.polygon([(x + 14, y - 4), (x + 17, y - 4), (x + 17, y + 2), (x + 22, y + 9), (x + 9, y + 9), (x + 14, y + 2)], fill='#bff3ff', outline=OUT); d.polygon([(x + 12, y + 6), (x + 19, y + 6), (x + 21, y + 9), (x + 10, y + 9)], fill='#5a8ae8')
            d.rectangle([x + 13, y + 20, x + 18, y + 28], fill='#3a4a6a', outline=OUT)
        elif kind == 'fire':
            d.rectangle([x + 4, y + 12, x + 27, y + 28], fill='#5a3a3a', outline=OUT); d.rectangle([x + 2, y + 8, x + 29, y + 13], fill='#7a4a3a', outline=OUT); d.rectangle([x + 12, y + 18, x + 19, y + 28], fill='#1a1014', outline=OUT)
            d.polygon([(x + 16, y - 8), (x + 9, y + 4), (x + 12, y + 8), (x + 20, y + 8), (x + 23, y + 3)], fill='#ff7a1a', outline=OUT); d.polygon([(x + 16, y - 2), (x + 13, y + 4), (x + 19, y + 4)], fill='#ffe24a'); d.rectangle([x + 14, y + 21, x + 17, y + 25], fill='#ff7a1a')
        elif kind == 'tower':
            d.rectangle([x + 10, y - 8, x + 21, y + 28], fill='#b8c0d0', outline=OUT); d.polygon([(x + 8, y - 8), (x + 16, y - 18), (x + 24, y - 8)], fill='#56688c', outline=OUT)
            for k in range(4): d.rectangle([x + 14, y - 4 + k * 7, x + 17, y - 1 + k * 7], fill='#ffe98a', outline=OUT)
            d.rectangle([x + 13, y + 22, x + 18, y + 28], fill='#3a4458', outline=OUT)
        elif kind == 'dark':
            d.rectangle([x + 5, y + 6, x + 26, y + 28], fill='#3a2a5a', outline=OUT); d.rectangle([x + 2, y - 2, x + 9, y + 28], fill='#2a1a4a', outline=OUT); d.rectangle([x + 22, y - 2, x + 29, y + 28], fill='#2a1a4a', outline=OUT)
            d.polygon([(x + 1, y - 2), (x + 5, y - 10), (x + 10, y - 2)], fill='#8a3ad0', outline=OUT); d.polygon([(x + 21, y - 2), (x + 26, y - 10), (x + 30, y - 2)], fill='#8a3ad0', outline=OUT)
            d.pieslice([x + 11, y + 16, x + 20, y + 40], 180, 360, fill='#0a0614', outline=OUT); d.ellipse([x + 13, y + 9, x + 18, y + 14], fill='#ff4ad0', outline=OUT)
        elif kind == 'isle':
            d.line([x + 10, y + 26, x + 13, y + 8], fill='#7a4f2a', width=2)
            for a, b in [(4, 6), (20, 4), (8, 1), (18, 10)]: d.line([x + 13, y + 8, x + a, y + b], fill='#2f8f3a', width=2)
            d.rectangle([x + 18, y + 18, x + 28, y + 27], fill='#c8862a', outline=OUT); d.rectangle([x + 18, y + 18, x + 28, y + 21], fill='#e0a03a', outline=OUT); d.rectangle([x + 22, y + 20, x + 24, y + 23], fill='#ffe24a')
    return f
def p_mount(snow=False):
    def f(d, x, y):
        d.polygon([(x - 2, y + 15), (x + 7, y - 4), (x + 17, y + 15)], fill='#8a7a6a', outline=OUT); d.polygon([(x + 7, y - 4), (x + 3, y + 6), (x + 8, y + 3), (x + 10, y + 8)], fill='#a89888')
        if snow: d.polygon([(x + 7, y - 4), (x + 4, y + 2), (x + 7, y + 1), (x + 10, y + 3)], fill='#ffffff')
    return f

def shape_world(C, R):
    yy, xx = np.mgrid[0:R * T, 0:C * T]; u = xx / T; v = yy / T
    wob = .07 * np.sin(u * .8 + 1) + .06 * np.cos(v * .9) + .04 * np.sin((u + v) * 1.7)
    land = ((u - 32) / 28.5) ** 2 + ((v - 27.5) / 23.5) ** 2 < 1 + wob
    bay = ((u - 32) / 8.5) ** 2 + ((v - 47) / 15.5) ** 2 < 1 + wob * .5
    land &= ~bay
    land |= ((u - 32) / 3.4) ** 2 + ((v - 41.3) / 3.0) ** 2 < 1          # うちゅうの はての 島
    land |= ((u - 58) / 3.6) ** 2 + ((v - 51.2) / 3.1) ** 2 < 1          # たからの島
    land |= ((u - 5.5) / 2.6) ** 2 + ((v - 51) / 2.2) ** 2 < 1           # 小島（宝箱）
    land |= ((u - 59) / 2.4) ** 2 + ((v - 4.5) / 2.0) ** 2 < 1           # 小島（宝箱）
    return land

def world():
    C, R = 64, 56
    m = Map('world', 'サイエンシア', C, R, pal=('#3f8fd8', '#5aa8ec', '#3478c0'), seed=501); m.bgm = 'field'; m.fx = 'town'
    land = shape_world(C, R); px = m.im.load(); rnd = m.rnd
    for cy in range(R):                              # 波
        for cx in range(C):
            if rnd.random() < .16:
                x, y = cx * T + rnd.randrange(10), cy * T + rnd.randrange(3, 13)
                for k in range(5): px[x + k, y - (1 if k in (1, 2) else 0)] = hexc('#8fd0f6')
    yy, xx = np.mgrid[0:R * T, 0:C * T]; u = xx / T; v = yy / T
    m.mask_paint(land, '#74c452', '#e8d8a0', '#5fae42', p=.03)
    shore = land.copy(); shore[2:, :] &= land[:-2, :]; shore[:-2, :] &= land[2:, :]; shore[:, 2:] &= land[:, :-2]; shore[:, :-2] &= land[:, 2:]
    for y, x in zip(*np.nonzero(land & ~shore)): px[int(x), int(y)] = hexc('#f0e4b0')
    # 地方ごとの 地面の 色（西＝生物の 森、北東＝地学の 岩、南東＝化学の 石だたみ）
    jit = np.random.RandomState(7).rand(R * T, C * T) * 1.6 - .8; wu = u + jit + .9 * np.sin(v * .7); wv = v + jit + .9 * np.sin(u * .6)      # さかいめを ぎざぎざに
    for cond, base, sp in [((wu < 23) & (wv < 36), '#62b84a', '#4f9e3c'), ((wu > 37) & (wv < 26), '#b8b47a', '#a09c62'), ((wu > 40) & (wv > 31), '#a8b0a0', '#909888')]:
        mk = cond & shore
        for y, x in zip(*np.nonzero(mk)): px[int(x), int(y)] = hexc(sp if rnd.random() < .05 else base)
    sea = np.zeros((R, C), bool)
    for cy in range(R):
        for cx in range(C):
            f = land[cy * T + 2:cy * T + 14, cx * T + 2:cx * T + 14].mean()
            if f < .55: sea[cy, cx] = True; m.solid[cy, cx] = True; m.res[cy, cx] = True
    # 道
    rects = []
    for a, b in ROADS:
        (x0, y0), (x1, y1) = pt(a), pt(b); assert x0 == x1 or y0 == y1, (a, b)
        rects.append((min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)))
    for (x0, y0, x1, y1) in rects: assert not sea[y0:y1 + 1, x0:x1 + 1].any(), ('道が 海の 上', x0, y0, x1, y1)
    m.path(rects, inset=2)
    # 場所の しるし
    for id, nm, x, y, kind in PLACES:
        m.prop(x, y, 2, 2, icon(kind)); m.block(x, y + 1, x + 1, y + 1, False)
        m.ent('place', x, y + 1, to=id, name=nm, w=2); m.keep(x, y + 2, x + 1, y + 2)
        assert not sea[y + 2, x], (id, 'front is sea')
    # みなと町の さんばし と 船の はじめの 場所
    fx, fy = FRONT['t2']; x = fx
    while not sea[fy, x]: x += 1
    m.path([(fx, fy, x - 1, fy)], inset=2); m.bridge(x, fy, x, fy, vert=False); sea[fy, x] = False; m.solid[fy, x] = False
    dock = [x + 1, fy]; assert sea[fy, x + 1]
    # 山・森・花
    for (x0, y0, x1, y1, dens) in [(5, 9, 12, 14, .8), (26, 13, 33, 24, .7), (38, 4, 46, 9, .5), (52, 9, 58, 16, .75), (56, 31, 60, 36, .6), (15, 21, 22, 25, .55), (36, 19, 40, 25, .6), (5, 21, 7, 26, .7), (21, 6, 30, 9, .6)]:
        for cy in range(y0, y1 + 1):
            for cx in range(x0, x1 + 1):
                if not m.res[cy, cx] and not sea[cy, cx] and rnd.random() < dens and cy > 0 and not m.res[cy - 1, cx]:
                    m.prop(cx, cy, 1, 1, p_mount(snow=(cy < 14)))
    m.forest([(x, y) for y in range(20, 37) for x in range(4, 24)], .34, .2)
    m.forest([(x, y) for y in range(8, 20) for x in range(12, 24)], .22, .5)
    m.forest([(x, y) for y in range(26, 32) for x in range(22, 44)], .16, .3)
    m.forest([(x, y) for y in range(36, 50) for x in range(8, 22)], .2, .2)
    m.forest([(x, y) for y in range(30, 48) for x in range(41, 58)], .08, .6)
    m.fill_free(.06, lambda x, y: m.flower(x, y, n=2)); m.fill_free(.07, m.tuft)
    # かんばん・宝箱
    m.sign(14, 36, '北へ 行くと みどりの村と 植物の森。\nぐるっと 北を まわると 東の 地方へ 行ける。')
    m.sign(21, 28, '西：みどりの村　東：大地のだんがい・みなと町\nまんなかの 入り江の 島へは 船で。')
    m.sign(51, 31, '東：みなと町 ポルト（船）　南：かがくの都 ラボリア')
    m.sign(25, 12, '東：星ふる丘　西：こん虫の原っぱ')
    m.ent('chest', 5, 51, id='wc1', gold=300); m.ent('chest', 59, 4, id='wc2', item='c8'); m.ent('chest', 33, 30, id='wc3', item='c7'); m.ent('chest', 22, 35, id='wc4', gold=150)
    m.spawn = {'def': list(FRONT['town'])}
    for id in FRONT: m.spawn[id] = list(FRONT[id])
    return m, sea, dock

def finish_world(m, sea, dock, outdir):
    for _, _, fn in sorted(m.q, key=lambda q: (q[0], q[1])): fn()
    m.im.convert('RGB').quantize(colors=96, method=Image.MEDIANCUT, dither=Image.NONE).save(outdir + 'wm_world.png'); m.im.convert('RGB').save(outdir + 'full_world.png')
    C, R = m.c, m.r; blk = {(e['x'], e['y']) for e in m.ents if e['t'] in ('sign', 'chest')}
    def flood(starts, ok):
        seen = set(starts); st = list(starts)
        while st:
            x, y = st.pop()
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                a, b = x + dx, y + dy
                if 0 <= a < C and 0 <= b < R and (a, b) not in seen and ok(a, b): seen.add((a, b)); st.append((a, b))
        return seen
    walk = lambda a, b: not m.solid[b, a] and (a, b) not in blk
    main = flood([tuple(m.spawn['def'])], walk); water = flood([tuple(dock)], lambda a, b: sea[b, a])
    assert any((dock[0] + dx, dock[1] + dy) in main for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))), '船に のれない'
    # 船から おりられる 岸
    shore = [(a, b) for (x, y) in water for a, b in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if 0 <= a < C and 0 <= b < R and walk(a, b)]
    reach = flood(list(main) + shore, walk)
    by_ship = []
    for e in m.ents:
        p = (e['x'], e['y']); near = [p] + [(p[0] + dx, p[1] + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
        assert any(q in reach for q in near), ('world とどかない', e)
        if not any(q in main for q in near): by_ship.append(e.get('to') or e.get('id'))
    for k, v in m.spawn.items(): assert tuple(v) in reach, ('world spawn', k, v)
    print('  船で 行く 場所：', by_ship, ' 歩ける マス', len(main), ' 海', len(water))
    assert sorted(by_ship) == sorted(['maou', 'isle', 'wc1', 'wc2']), by_ship
    rows = [''.join('~' if sea[y, x] else ('#' if m.solid[y, x] else '.') for x in range(C)) for y in range(R)]
    # ちずの 画面と「いどうの 絵」用：小さい 地図と、場所・道の データ
    th = m.im.convert('RGB').resize((C * 5, R * 5), Image.LANCZOS).quantize(colors=64, method=Image.MEDIANCUT, dither=Image.NONE); th.save(outdir + 'map_w_new.png')
    pos = {('lab' if k == 'town' else k): [round((FRONT[k][0] + 1) / C * 100, 1), round((FRONT[k][1] - .5) / R * 100, 1)] for k in FRONT}
    for k, (x, y) in J.items(): pos[k] = [round((x + .5) / C * 100, 1), round((y + .5) / R * 100, 1)]
    pos['e2x'] = pos['e2']
    roads = [['lab' if a == 'town' else a, 'lab' if b == 'town' else b] for a, b in ROADS if 'e2x' not in (a, b)] + [['j10', 'e2']] + [['t2', 'maou'], ['t2', 'isle']]      # さいごの 2つは 船の 道
    del pos['e2x']
    json.dump({'POS': pos, 'ROADS': roads}, open(outdir + 'mapdata.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    return dict(id=m.id, name=m.name, w=C, h=R, solid=rows, ents=m.ents, spawn=m.spawn, fx=m.fx, bgm=m.bgm, dock=dock)

# ---------- 町の 部品 ----------
def p_pot(d, x, y):
    d.ellipse([x + 3, y + 11, x + 13, y + 15], fill=(0, 0, 0, 60)); d.ellipse([x + 3, y + 3, x + 12, y + 14], fill='#c8703a', outline=OUT); d.rectangle([x + 5, y + 1, x + 10, y + 4], fill='#e0904a', outline=OUT); d.line([x + 5, y + 7, x + 6, y + 11], fill='#f0b070')
def p_barrel(d, x, y):
    d.ellipse([x + 2, y + 11, x + 13, y + 15], fill=(0, 0, 0, 60)); d.rounded_rectangle([x + 3, y + 1, x + 12, y + 14], 2, fill='#a8703a', outline=OUT); d.line([x + 3, y + 4, x + 12, y + 4], fill='#5a5a68'); d.line([x + 3, y + 11, x + 12, y + 11], fill='#5a5a68'); d.line([x + 6, y + 2, x + 6, y + 13], fill='#c8904a')
def p_drawer(d, x, y):
    d.rectangle([x + 1, y - 2, x + 14, y + 14], fill='#a8703a', outline=OUT)
    for k in range(3): d.rectangle([x + 3, y + k * 5, x + 12, y + 3 + k * 5], fill='#c8904a', outline='#5a3a1a'); d.point((x + 7, y + 2 + k * 5), fill='#ffe24a'); d.point((x + 8, y + 2 + k * 5), fill='#ffe24a')
def p_books(d, x, y):
    d.rectangle([x, y - 6, x + 15, y + 14], fill='#7a4f2a', outline=OUT)
    for r in range(3):
        d.rectangle([x + 2, y - 4 + r * 6, x + 13, y + r * 6], fill='#3c2616')
        for i, c in enumerate(['#e0452c', '#3f7fd0', '#5fd35a', '#ffd21a', '#b06aff']): d.rectangle([x + 2 + i * 2 + (r % 2), y - 4 + r * 6, x + 3 + i * 2 + (r % 2), y + r * 6], fill=c)
def p_bed(d, x, y):       # 1x2
    d.rectangle([x + 1, y, x + 14, y + 29], fill='#8a5a30', outline=OUT); d.rectangle([x + 2, y + 2, x + 13, y + 9], fill='#ffffff', outline='#a8b4c4'); d.rectangle([x + 2, y + 10, x + 13, y + 27], fill='#e0452c', outline='#8a1a1a'); d.line([x + 2, y + 13, x + 13, y + 13], fill='#ffb0a0')
def p_table(d, x, y):     # 2x1
    d.rectangle([x + 2, y + 2, x + 29, y + 11], fill='#c8904a', outline=OUT); d.rectangle([x + 4, y + 11, x + 6, y + 15], fill='#7a4f2a'); d.rectangle([x + 25, y + 11, x + 27, y + 15], fill='#7a4f2a'); d.ellipse([x + 12, y + 3, x + 18, y + 8], fill='#ffffff', outline='#a8b4c4')
def p_stall(col):         # 2x1 やたい
    def f(d, x, y):
        d.rectangle([x + 1, y + 4, x + 30, y + 13], fill='#b98a50', outline=OUT)
        for i in range(0, 30, 6): d.polygon([(x + 1 + i, y - 6), (x + 7 + i, y - 6), (x + 7 + i, y + 2), (x + 1 + i, y + 2)], fill=col if (i // 6) % 2 else '#ffffff', outline=OUT)
        for a, c in [(6, '#ff6a5a'), (14, '#ffe24a'), (22, '#5fd35a')]: d.ellipse([x + a, y + 5, x + a + 5, y + 10], fill=c, outline=OUT)
    return f
def srch(m, id, cx, cy, draw, kind, **rw):
    m.prop(cx, cy, 1, 1, draw); m.ent('srch', cx, cy, id=id, kind=kind, **rw)
def vault(m, x0, y0, x1, y1, door, id, key, col=('#8a8498', '#aaa4b8', '#5a5468')):
    d = m.d
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            edge = x in (x0, x1) or y in (y0, y1)
            if edge and (x, y) != tuple(door):
                def f(x=x, y=y):
                    d.rectangle([x * T, y * T - 6, x * T + T - 1, y * T + T - 1], fill=col[0], outline=OUT); d.line([x * T + 1, y * T - 5, x * T + T - 2, y * T - 5], fill=col[1])
                    d.line([x * T, y * T + 2, x * T + T - 1, y * T + 2], fill=col[2]); d.line([x * T + 7, y * T - 5, x * T + 7, y * T + 2], fill=col[2]); d.line([x * T + 3, y * T + 3, x * T + 3, y * T + T - 1], fill=col[2]); d.line([x * T + 11, y * T + 3, x * T + 11, y * T + T - 1], fill=col[2])
                m.later(y * T + T, f); m.block(x, y)
            else:
                d.rectangle([x * T, y * T, x * T + T - 1, y * T + T - 1], fill='#d8cfc0'); m.block(x, y, v=False)
    m.ent('lock', door[0], door[1], id=id, key=key)
def npcs(m, lst):
    for id, spr, nm, x, y in lst: m.ent('npc', x, y, id=id, spr=spr, name=nm)

def t1():       # みどりの村（生物の 地方）
    m = Map('t1', 'みどりの村', 26, 20, pal=('#62b84a', '#4f9e3c', '#84d066'), seed=511); m.bgm = 'town'; m.fx = 'leaf'
    m.path([(12, 9, 13, 19), (3, 9, 22, 10), (5, 7, 6, 9), (17, 7, 18, 9), (6, 10, 7, 12), (18, 10, 19, 12)], col=('#e4d090', '#bc9c5a', '#d0b878'))
    m.water([('e', 22.3, 5.6, 1.5, 1.1)])
    m.house(4, 3, 4, 4, 1, roof='#4a8fe0', sign='bed', act='inn')
    m.house(16, 3, 4, 4, 1, style='awning', sign='gem', act='tshop')
    m.house(4, 13, 4, 3, 2, roof='#3f9a6a', sign='home', act='go:h1')
    vault(m, 17, 13, 21, 16, (19, 13), 't1k', 1); m.ent('chest', 18, 15, id='t1v1', acc='x9'); m.ent('chest', 20, 15, id='t1v2', gold=400)
    m.prop(10, 4, 4, 3, p_oak); m.keep(10, 7, 13, 8)
    srch(m, 't1p1', 9, 15, p_pot, 'つぼ', gold=30); srch(m, 't1p2', 10, 15, p_pot, 'つぼ'); srch(m, 't1p3', 8, 6, p_barrel, 'タル', item='c1'); srch(m, 't1p4', 21, 8, p_barrel, 'タル', gold=45)
    m.sign(14, 17, 'みどりの村\nやどや・おまもりの 店・村長の 家');
    npcs(m, [('t1elder', 'elder', '村長', 9, 12), ('t1girl', 'girl', '花を そだてる 子', 15, 12), ('t1res', 'res1', '森の 研究員', 21, 11), ('t1kid', 'kid', '虫とりの 子', 3, 11)])
    for y in (11, 12):
        for x in range(14, 17): m.flower(x, y, n=4)
    exits(m, [(12, 19), (13, 19)])
    m.border(2, pine=.15, gaps=((12, 19), (13, 19))); m.forest([(x, y) for y in range(2, 18) for x in range(2, 24)], .12, .2)
    m.fill_free(.14, lambda x, y: m.flower(x, y, n=2)); m.fill_free(.1, m.tuft)
    m.spawn = {'def': [12, 17], 'inn': [5, 7], 'tshop': [17, 7], 'h1': [6, 16]}
    return m

def t2():       # みなと町 ポルト（地学の 地方）
    m = Map('t2', 'みなと町 ポルト', 26, 20, pal=('#e8d8a0', '#d4c488', '#f4e8bc'), seed=521); m.bgm = 'sea'; m.fx = 'town'
    m.water([('r', 20, 0, 25, 19)], col=('#3f8fd8', '#8fd0f6', '#5aa8ec'))
    m.path([(4, 16, 5, 19), (4, 9, 19, 10), (4, 9, 5, 17), (8, 7, 9, 9), (15, 7, 16, 9), (11, 10, 12, 12)], col=('#f8f0d8', '#c8b890', '#e8dcc0'))
    m.bridge(20, 9, 22, 10, vert=False); m.prop(23, 8, 2, 1, p_boat, solid=False)
    m.house(7, 3, 4, 4, 1, roof='#4a8fe0', sign='bed', act='inn')
    m.house(14, 3, 4, 4, 1, style='awning', sign='gem', act='tshop')
    m.house(10, 13, 4, 3, 1, roof='#e0a03a', sign='home', act='go:h2')
    m.prop(17, 14, 2, 4, p_lighthouse)
    vault(m, 2, 3, 5, 6, (4, 6), 't2k', 2); m.ent('chest', 3, 4, id='t2v1', acc='x10'); m.ent('chest', 4, 4, id='t2v2', gold=800)
    srch(m, 't2p1', 12, 7, p_barrel, 'タル', gold=40); srch(m, 't2p2', 13, 7, p_barrel, 'タル', item='c7'); srch(m, 't2p3', 7, 14, p_crate, '木ばこ'); srch(m, 't2p4', 18, 11, p_crate, '木ばこ', gold=60); srch(m, 't2p5', 2, 12, p_pot, 'つぼ', item='c5')
    m.prop(6, 11, 2, 1, p_stall('#3f7fd0')); m.prop(14, 11, 2, 1, p_stall('#e0452c'))
    m.sign(7, 17, 'みなと町 ポルト\nやどや・かいがらの 店・船長の 家')
    npcs(m, [('t2cap', 'sailor', '船長', 19, 8), ('t2girl', 'girl', '魚うりの むすめ', 8, 12), ('t2elder', 'elder', 'みなとの 長', 3, 8), ('t2res', 'res2', '天気よほうし', 16, 12), ('t2kid', 'kid', 'つりの 子', 19, 12)])
    exits(m, [(4, 19), (5, 19)])
    for (x, y) in [(2, 14), (3, 16), (8, 17), (14, 18), (1, 9)]: m.rock(x, y, col=('#c8c0a8', '#9a9480', '#e8e0c8'))
    for x in range(0, 20):
        if (x, 19) not in ((4, 19), (5, 19)): m.rock(x, 19, big=True)
        m.rock(x, 0, big=True)
    for y in range(1, 19): m.rock(0, y, big=True)
    m.fill_free(.05, m.pebble)
    m.spawn = {'def': [4, 17], 'inn': [8, 7], 'tshop': [15, 7], 'h2': [11, 16]}
    return m

def t3():       # かがくの都 ラボリア（化学の 地方）
    m = Map('t3', 'かがくの都 ラボリア', 26, 20, pal=('#c8d0d8', '#b0bac4', '#dfe6ee'), seed=531); m.bgm = 'lab'; m.fx = 'spark'
    m.path([(12, 0, 13, 17), (3, 9, 22, 10), (5, 7, 6, 9), (18, 7, 19, 9), (6, 10, 7, 12), (18, 10, 19, 11)], col=('#eef2f8', '#8a94a6', '#dfe6ee'))
    m.house(4, 3, 4, 4, 1, roof='#4a8fe0', style='dome', sign='bed', act='inn')
    m.house(17, 3, 4, 4, 1, style='awning', sign='gem', act='tshop')
    m.house(4, 13, 5, 4, 2, wall='#eef2f8', roof='#b06aff', style='flat', sign='book', act='go:h3')
    vault(m, 17, 12, 21, 15, (19, 12), 't3k', 3, col=('#b8a040', '#e8d070', '#8a7420')); m.ent('chest', 18, 14, id='t3v1', acc='x11'); m.ent('chest', 20, 14, id='t3v2', gold=1500)
    m.prop(12, 9, 2, 2, p_fountain)
    srch(m, 't3p1', 9, 6, p_urn, 'つぼ', gold=50); srch(m, 't3p2', 15, 6, p_urn, 'つぼ', item='c2'); srch(m, 't3p3', 10, 14, p_crate, '木ばこ'); srch(m, 't3p4', 22, 8, p_crate, '木ばこ', item='c4')
    m.lamp(10, 8); m.lamp(15, 8); m.lamp(10, 11); m.lamp(15, 11)
    m.sign(14, 15, 'かがくの都 ラボリア\nやどや・はつめいの 店・としょしつ')
    npcs(m, [('t3mayor', 'hakase', '市長', 14, 12), ('t3res', 'res2', '実験の 助手', 8, 11), ('t3girl', 'girl', '見習い はつめい家', 21, 11), ('t3guard', 'guard', '門番', 11, 2)])
    exits(m, [(12, 0), (13, 0)])
    def p_wall(d, x, y):
        d.rectangle([x, y - 5, x + 15, y + 15], fill='#8a94a6', outline=OUT); d.line([x + 1, y - 4, x + 14, y - 4], fill='#c4ccd8'); d.line([x, y + 5, x + 15, y + 5], fill='#5a6474'); d.line([x + 8, y - 4, x + 8, y + 5], fill='#5a6474'); d.line([x + 4, y + 6, x + 4, y + 15], fill='#5a6474'); d.line([x + 12, y + 6, x + 12, y + 15], fill='#5a6474')
    for y in range(20):
        for x in range(26):
            if (x < 2 or x > 23 or y < 2 or y > 17) and (x, y) not in ((12, 0), (13, 0), (12, 1), (13, 1)): m.prop(x, y, 1, 1, p_wall)
    m.prop(11, 1, 1, 1, p_pillar()); m.prop(14, 1, 1, 1, p_pillar())
    m.spawn = {'def': [12, 2], 'inn': [5, 7], 'tshop': [18, 7], 'h3': [6, 17]}
    return m

def room(id, name, back, memos, things, npc, seed, floor=('#c8a070', '#b89060', '#d8b080'), wall=(('#6a4a3a', '#7a5a4a', '#8a6a5a'), ('#a8805a', '#b8906a', '#5a3a2a'), '#d8b890')):
    m = Map(id, name, 14, 11, pal=wall[0], seed=seed, solid=True); m.bgm = 'town'
    m.floor([(2, 3, 11, 8), (6, 9, 7, 10)], col=floor); m.walls(wall[0], wall[1], wall[2]); m.res[:] = m.solid
    for i, (mid, x, title, text) in enumerate(memos): obs(m, mid, x, 2, title, text, p_books)
    for (sid, x, y, draw, kind, rw) in things: srch(m, sid, x, y, draw, kind, **rw)
    m.prop(10, 4, 1, 2, p_bed); m.prop(5, 5, 2, 1, p_table)
    if npc: m.ent('npc', npc[3], npc[4], id=npc[0], spr=npc[1], name=npc[2])
    m.ent('exit', 6, 10, to=back[0], sp=back[1]); m.ent('exit', 7, 10, to=back[0], sp=back[1]); m.spawn = {'def': [6, 8]}
    return m
def h1():
    return room('h1', '村長の 家', ('t1', 'h1'), [('h1m1', 3, 'こん虫の 育ち方', 'チョウ・カブトムシ・ハチ・ハエ・アリは さなぎに なる（完全変態）。バッタ・トンボ・セミ・カマキリは さなぎに ならない（不完全変態）。'),
        ('h1m2', 5, '冬ごしの すがた', '卵で 冬を こす：カマキリ・バッタ・コオロギ。幼虫：カブトムシ・セミ。さなぎ：モンシロチョウ・アゲハ。成虫：テントウムシ・ミツバチ。'),
        ('h1m3', 8, '血液の じゅんかん', '心臓→肺→心臓が 肺じゅんかん、心臓→全身→心臓が 体じゅんかん。肺静脈には 酸素の 多い 血液（動脈血）が 流れている。')],
        [('h1s1', 2, 5, p_drawer, 'タンス', dict(gold=60)), ('h1s2', 2, 8, p_pot, 'つぼ', dict(item='c4')), ('h1s3', 11, 8, p_pot, 'つぼ', dict())], ('h1mom', 'mama', '村長の おくさん', 8, 6), 541)
def h2():
    return room('h2', '船長の 家', ('t2', 'h2'), [('h2m1', 3, '月の 満ち欠け', '新月→三日月→上弦の月→満月→下弦の月→新月と 変わり、約29.5日で ひとめぐり。上弦の月は 夕方に 南の空、満月は 真夜中に 南の空に 見える。'),
        ('h2m2', 5, '星の 動き', '北の空の 星は、北極星を 中心に 反時計回りに 1時間に 15度 動く。同じ 時刻に 見える 位置は、1か月に 30度ずつ ずれていく。'),
        ('h2m3', 8, '前線と 天気', '寒冷前線が 通ると、せまい はんいに 強い 雨が ふり、気温が 下がる。温暖前線が 通ると、広い はんいに おだやかな 雨が ふり、気温が 上がる。')],
        [('h2s1', 2, 5, p_drawer, 'タンス', dict(item='c6')), ('h2s2', 2, 8, p_barrel, 'タル', dict(gold=80)), ('h2s3', 11, 8, p_barrel, 'タル', dict())], ('h2wife', 'mama', '船長の おくさん', 8, 6), 542, floor=('#b8c8d8', '#a8b8c8', '#c8d8e8'))
def h3():
    return room('h3', 'ラボリアの としょしつ', ('t3', 'h3'), [('h3m1', 2, '気体の あつめ方', '水に とけにくい 気体（酸素・水素）は 水上置換。水に とけやすく 空気より 軽い アンモニアは 上方置換。空気より 重い 二酸化炭素は 下方置換でも 集められる。'),
        ('h3m2', 4, '気体の つくり方', '酸素＝二酸化マンガン＋過酸化水素水。二酸化炭素＝石灰石＋塩酸。水素＝亜鉛や 鉄＋塩酸。アンモニア＝塩化アンモニウムと 水酸化カルシウムを まぜて 熱する。'),
        ('h3m3', 6, '色で 見分ける 薬品', 'BTB液は 酸性で 黄色・中性で 緑色・アルカリ性で 青色。フェノールフタレイン液は アルカリ性の ときだけ 赤色に なる。'),
        ('h3m4', 9, '金属と 水よう液', 'アルミニウムは 塩酸にも 水酸化ナトリウム水よう液にも とけて 水素を 出す。鉄は 塩酸には とけるが、水酸化ナトリウム水よう液には とけない。銅は どちらにも とけない。')],
        [('h3s1', 2, 6, p_drawer, 'ひきだし', dict(gold=100)), ('h3s2', 11, 8, p_urn, 'つぼ', dict(item='c8'))], ('h3lib', 'res1', 'ししょ', 8, 6), 543, floor=('#d8dce8', '#c8ccd8', '#e8ecf4'), wall=(('#4a5a7a', '#5a6a8a', '#6a7a9a'), ('#7a8aaa', '#8a9aba', '#3a4a6a'), '#b8c8e0'))

def isle():     # たからの島（船で 行く）
    m = Map('isle', 'たからの島', 20, 16, pal=('#f0e4b0', '#e0d098', '#fff4c8'), seed=551); m.bgm = 'sea'; m.fx = 'town'
    m.water([('r', 0, 0, 19, 1), ('r', 0, 14, 19, 15), ('r', 0, 0, 1, 15), ('r', 18, 0, 19, 15)], col=('#3f8fd8', '#8fd0f6', '#5aa8ec'))
    m.keep(9, 12, 10, 13)
    vault(m, 3, 3, 7, 6, (5, 6), 'ik1', 1); m.ent('chest', 4, 4, id='iv1', gold=500); m.ent('chest', 6, 4, id='iv1b', item='c8')
    vault(m, 8, 3, 12, 6, (10, 6), 'ik2', 2); m.ent('chest', 9, 4, id='iv2', gold=1000); m.ent('chest', 11, 4, id='iv2b', item='c3')
    vault(m, 13, 3, 17, 6, (15, 6), 'ik3', 3, col=('#b8a040', '#e8d070', '#8a7420')); m.ent('chest', 14, 4, id='iv3', acc='x12'); m.ent('chest', 16, 4, id='iv3b', gold=2000)
    m.ent('chest', 3, 11, id='ic1', gold=200); srch(m, 'ip1', 16, 11, p_barrel, 'タル', item='c7'); srch(m, 'ip2', 15, 12, p_crate, '木ばこ', gold=70)
    m.ent('npc', 12, 10, id='hermit', spr='elder', name='島の ばんにん')
    m.sign(8, 9, 'どう・ぎん・きんの カギで ひらく\n3つの たからの へや')
    for (x, y) in [(3, 8), (16, 8), (5, 12), (13, 12)]: m.tree(x, y, 't', col=('#2f8f3a', '#5fc04a', '#8fe070', '#1c5a2a'))
    m.ent('exit', 9, 13, to='map'); m.ent('exit', 10, 13, to='map'); m.bridge(9, 13, 10, 13)
    m.fill_free(.06, m.pebble)
    m.spawn = {'def': [9, 12]}
    return m

def build(out, outdir):
    m, sea, dock = world(); out['world'] = finish_world(m, sea, dock, outdir); print('world', m.c, m.r, len(m.ents), os.path.getsize(outdir + 'wm_world.png'))
    for fn in (t1, t2, t3, h1, h2, h3, isle):
        m = fn(); out[m.id] = m.finish(outdir); print(m.id, m.c, m.r, len(m.ents), os.path.getsize(outdir + 'wm_' + m.id + '.png'))
