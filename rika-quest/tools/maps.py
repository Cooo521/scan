# 理科クエスト：町と 9つの エリア、うちゅうの はて の 地図
import json, sys
from mapkit import *
OUTD = 'out/'; os.makedirs(OUTD, exist_ok=True)
MEMO = {}   # しらべる ポイント（理科メモ）
def obs(m, id, cx, cy, title, text, draw=None, w=1, h=1):
    MEMO[id] = dict(t=title, x=text, a=m.id)
    if draw: m.prop(cx, cy, w, h, draw)
    m.ent('obs', cx, cy, id=id)
def mons(m, pts):
    for (x, y) in pts: m.ent('mon', x, y)
def gate(m, cells):
    for (x, y) in cells: m.ent('gate', x, y)
def exits(m, cells, to='map'):
    for (x, y) in cells: m.ent('exit', x, y, to=to)

# ---------- 小物 ----------
def p_plant(col='#4fb24a', fl=None):
    def f(d, x, y):
        d.ellipse([x + 2, y + 11, x + 13, y + 15], fill=(0, 0, 0, 50))
        d.polygon([(x + 8, y + 13), (x + 1, y + 5), (x + 6, y + 8)], fill=col, outline='#1c5a2a'); d.polygon([(x + 8, y + 13), (x + 15, y + 4), (x + 10, y + 8)], fill=col, outline='#1c5a2a'); d.polygon([(x + 8, y + 13), (x + 7, y + 1), (x + 10, y + 6)], fill='#7fd868', outline='#1c5a2a')
        if fl:
            for (a, b) in [(4, 4), (12, 3), (8, 1)]: d.rectangle([x + a - 1, y + b - 1, x + a + 1, y + b + 1], fill=fl); d.point((x + a, y + b), fill='#ffe24a')
    return f
def p_seed(d, x, y):
    d.ellipse([x + 3, y + 10, x + 13, y + 15], fill=(0, 0, 0, 50)); d.ellipse([x + 3, y + 5, x + 9, y + 13], fill='#c8935a', outline='#5a3a1a'); d.ellipse([x + 8, y + 7, x + 13, y + 13], fill='#e8d8a0', outline='#5a3a1a'); d.line([x + 6, y + 5, x + 7, y + 1], fill='#4fb24a'); d.point((x + 8, y + 1), fill='#7fd868')
def p_root(d, x, y):
    d.rectangle([x + 5, y + 1, x + 10, y + 9], fill='#8a5a30', outline='#3c2616'); d.ellipse([x + 3, y - 1, x + 12, y + 4], fill='#d8b078', outline='#3c2616')
    for (a, b) in [(2, 14), (5, 15), (8, 15), (11, 15), (14, 13)]: d.line([x + 8, y + 9, x + a, y + b], fill='#6a4424')
def p_hopper(d, x, y):
    for i in range(5): d.line([x + 2 + i * 3, y + 15, x + 1 + i * 3, y + 6], fill='#3f8a34'); d.line([x + 3 + i * 3, y + 15, x + 4 + i * 3, y + 8], fill='#7fd060')
    d.ellipse([x + 5, y + 4, x + 12, y + 8], fill='#9be04a', outline='#2f6a1a'); d.line([x + 11, y + 7, x + 14, y + 3], fill='#2f6a1a'); d.point((x + 6, y + 5), fill='#1a1a1a')
def p_pupa(d, x, y):
    d.line([x + 2, y + 15, x + 10, y + 2], fill='#6a4424', width=2); d.line([x + 8, y + 5, x + 14, y + 3], fill='#6a4424')
    d.ellipse([x + 8, y + 5, x + 13, y + 13], fill='#b8c860', outline='#5a6a20'); d.line([x + 9, y + 8, x + 12, y + 8], fill='#8a9a40'); d.line([x + 9, y + 10, x + 12, y + 10], fill='#8a9a40')
def p_dry(d, x, y):
    d.ellipse([x + 1, y + 9, x + 14, y + 15], fill=(0, 0, 0, 40))
    for i in range(7): d.line([x + 2 + i * 2, y + 14, x + (i * 5) % 13 + 1, y + 4 + i % 3], fill='#c8a860'); d.line([x + 3 + i * 2, y + 14, x + (i * 7) % 12 + 2, y + 6], fill='#a8884a')
def p_bone(d, x, y):
    d.line([x + 3, y + 12, x + 12, y + 4], fill='#f4f0e0', width=3); d.line([x + 3, y + 12, x + 12, y + 4], fill='#c8c0a8')
    for (a, b) in [(2, 11), (4, 14), (11, 2), (13, 5)]: d.ellipse([x + a - 2, y + b - 2, x + a + 2, y + b + 2], fill='#f4f0e0', outline='#8a8470')
    d.line([x + 4, y + 11, x + 11, y + 5], fill='#f4f0e0', width=2)
def p_scope(d, x, y):
    d.rectangle([x + 1, y + 9, x + 14, y + 14], fill='#8a8498', outline=OUT); d.rectangle([x + 3, y + 7, x + 12, y + 9], fill='#3a3a4a')
    d.line([x + 6, y + 8, x + 10, y - 2], fill='#dfe6ee', width=3); d.line([x + 6, y + 8, x + 10, y - 2], fill='#5a6474'); d.rectangle([x + 9, y - 4, x + 12, y - 1], fill='#22222e'); d.ellipse([x + 4, y + 4, x + 8, y + 7], fill='#7ad0f0', outline=OUT)
def p_puddle(d, x, y):
    d.ellipse([x + 1, y + 5, x + 14, y + 13], fill='#3f8ad0', outline='#8fd0f6'); d.point((x + 5, y + 8), fill='#bff3ff'); d.ellipse([x + 8, y + 8, x + 11, y + 10], fill='#7ae05a'); d.point((x + 4, y + 10), fill='#7ae05a')
def p_heart(d, x, y):
    d.ellipse([x + 1, y + 10, x + 14, y + 15], fill=(0, 0, 0, 60)); d.polygon([(x + 8, y + 14), (x + 1, y + 6), (x + 3, y + 2), (x + 7, y + 3), (x + 8, y + 5), (x + 9, y + 3), (x + 13, y + 2), (x + 15, y + 6)], fill='#d8506a', outline='#6a1a2a')
    d.line([x + 4, y + 4, x + 6, y + 4], fill='#ff9ab0'); d.line([x + 8, y + 6, x + 8, y + 12], fill='#a8304a')
def p_vent(d, x, y):
    d.ellipse([x + 2, y + 6, x + 13, y + 14], fill='#16121e', outline='#7a739a'); d.arc([x + 4, y - 2, x + 9, y + 6], 90, 270, fill='#bfe6ff'); d.arc([x + 7, y - 4, x + 12, y + 4], 270, 90, fill='#bfe6ff')
def p_starch(d, x, y):
    d.ellipse([x + 2, y + 10, x + 13, y + 15], fill=(0, 0, 0, 50)); d.ellipse([x + 2, y + 4, x + 13, y + 13], fill='#f4ecd8', outline='#8a8470')
    for (a, b) in [(5, 7), (9, 6), (7, 10), (11, 9)]: d.point((x + a, y + b), fill='#b0a890')
def p_cstone(sym):
    def f(d, x, y):
        d.ellipse([x + 1, y + 10, x + 14, y + 15], fill=(0, 0, 0, 70)); d.rounded_rectangle([x + 2, y - 2, x + 13, y + 13], 3, fill='#5a6a8a', outline='#1c2438'); d.line([x + 4, y, x + 7, y], fill='#8a9ac0')
        for (a, b) in sym: d.point((x + a, y + b), fill='#fff6a0')
        for i in range(len(sym) - 1): d.line([x + sym[i][0], y + sym[i][1], x + sym[i + 1][0], y + sym[i + 1][1]], fill=hexc('#fff6a0', 110))
        for (a, b) in sym: d.point((x + a, y + b), fill='#ffffff')
    return f
def p_dial(d, x, y):
    d.ellipse([x, y + 4, x + 15, y + 15], fill='#b8c0d0', outline='#1c2438'); d.ellipse([x + 2, y + 6, x + 13, y + 13], fill='#d8deea')
    d.polygon([(x + 8, y + 10), (x + 8, y), (x + 12, y + 10)], fill='#8a94a6', outline='#1c2438'); d.line([x + 8, y + 10, x + 3, y + 12], fill='#3a4458')
def p_box(d, x, y):       # 百葉箱
    d.line([x + 3, y + 8, x + 2, y + 15], fill='#8a94a6'); d.line([x + 12, y + 8, x + 13, y + 15], fill='#8a94a6')
    d.rectangle([x + 1, y - 2, x + 14, y + 9], fill='#ffffff', outline=OUT); d.polygon([(x - 1, y - 2), (x + 8, y - 7), (x + 16, y - 2)], fill='#eef2f8', outline=OUT)
    for k in range(4): d.line([x + 3, y + k * 2, x + 12, y + k * 2], fill='#a8b4c4')
def p_vane(d, x, y):
    d.rectangle([x + 7, y - 6, x + 8, y + 14], fill='#6a7486'); d.ellipse([x + 4, y + 12, x + 11, y + 15], fill='#4a5464')
    d.polygon([(x + 1, y - 5), (x + 8, y - 8), (x + 8, y - 2)], fill='#e0452c', outline=OUT); d.line([x + 8, y - 5, x + 15, y - 5], fill=OUT); d.polygon([(x + 12, y - 8), (x + 15, y - 5), (x + 12, y - 2)], fill='#ffd21a')
    d.line([x + 3, y + 3, x + 12, y + 3], fill='#6a7486')
    for a in (3, 8, 12): d.ellipse([x + a - 2, y + 2, x + a + 1, y + 5], fill='#dfe6ee', outline=OUT)
def p_cloudboard(d, x, y):
    d.rectangle([x + 2, y + 9, x + 3, y + 15], fill='#7a4f2a'); d.rectangle([x + 12, y + 9, x + 13, y + 15], fill='#7a4f2a')
    d.rectangle([x, y - 3, x + 15, y + 9], fill='#7ab8e8', outline='#3a2a1a'); d.ellipse([x + 2, y + 1, x + 8, y + 6], fill='#ffffff'); d.ellipse([x + 6, y - 1, x + 13, y + 6], fill='#ffffff'); d.line([x + 3, y + 7, x + 12, y + 7], fill='#dfe6ee')
def p_wreck(d, x, y):
    d.polygon([(x, y + 13), (x + 3, y + 5), (x + 24, y + 3), (x + 30, y + 9), (x + 26, y + 14)], fill='#8a5a30', outline='#3c2616')
    for k in range(5): d.line([x + 5 + k * 5, y + 5, x + 4 + k * 5, y + 13], fill='#6a4424')
    d.line([x + 14, y + 5, x + 20, y - 8], fill='#3c2616', width=2); d.polygon([(x + 20, y - 8), (x + 27, y - 3), (x + 18, y - 1)], fill='#e8e0c8', outline='#8a8470')
def p_boat(d, x, y):
    d.polygon([(x - 2, y + 6), (x + 18, y + 6), (x + 15, y + 13), (x + 1, y + 13)], fill='#c8503c', outline='#3c2616'); d.line([x, y + 8, x + 16, y + 8], fill='#ffffff')
    d.line([x + 8, y + 6, x + 8, y - 12], fill='#3c2616'); d.polygon([(x + 9, y - 12), (x + 17, y - 9), (x + 9, y - 6)], fill='#4aa8ff', outline='#22324a')
def p_chart(d, x, y):
    d.rectangle([x + 2, y + 9, x + 3, y + 15], fill='#7a4f2a'); d.rectangle([x + 12, y + 9, x + 13, y + 15], fill='#7a4f2a'); d.rectangle([x, y - 3, x + 15, y + 9], fill='#f4f0e0', outline='#3a2a1a')
    d.arc([x + 2, y - 1, x + 10, y + 7], 0, 360, fill='#3f7fd0'); d.arc([x + 4, y + 1, x + 8, y + 5], 0, 360, fill='#3f7fd0'); d.line([x + 10, y + 6, x + 14, y], fill='#e0452c'); d.polygon([(x + 14, y), (x + 11, y + 1), (x + 13, y + 3)], fill='#e0452c')
def p_fossil(d, x, y):
    d.ellipse([x, y + 9, x + 15, y + 15], fill=(0, 0, 0, 60)); d.polygon([(x + 1, y + 13), (x + 2, y + 3), (x + 8, y - 1), (x + 14, y + 4), (x + 15, y + 13)], fill='#b8a888', outline=OUT)
    d.arc([x + 4, y + 3, x + 12, y + 11], 0, 360, fill='#5a4a3a'); d.arc([x + 6, y + 5, x + 10, y + 9], 0, 300, fill='#5a4a3a'); d.point((x + 8, y + 7), fill='#5a4a3a')
def p_pebbles(d, x, y):
    for (a, b, r, c) in [(4, 11, 3, '#b8b8c4'), (10, 12, 3, '#9a9aa8'), (7, 7, 4, '#c8c8d2'), (12, 7, 2, '#a8a8b4')]: d.ellipse([x + a - r, y + b - r + 1, x + a + r, y + b + r - 1], fill=c, outline='#5a5a68')
def p_lavarock(d, x, y):
    d.ellipse([x, y + 10, x + 15, y + 15], fill=(0, 0, 0, 60)); d.polygon([(x + 1, y + 13), (x + 3, y + 3), (x + 9, y), (x + 14, y + 5), (x + 15, y + 13)], fill='#4a4450', outline=OUT)
    for (a, b) in [(5, 5), (9, 4), (7, 9), (11, 9), (4, 10)]: d.point((x + a, y + b), fill='#e8e8f0')
    d.line([x + 3, y + 12, x + 6, y + 8], fill='#ff7a1a')
def p_crack(d, x, y):
    d.line([(x + 1, y + 3), (x + 5, y + 6), (x + 4, y + 10), (x + 9, y + 12), (x + 14, y + 9)], fill='#2a1a14', width=2); d.line([(x + 5, y + 6), (x + 10, y + 4), (x + 13, y + 1)], fill='#2a1a14')
def p_steam(d, x, y):
    d.ellipse([x + 3, y + 8, x + 12, y + 14], fill='#3a2a24', outline='#6a5040'); d.ellipse([x + 4, y + 1, x + 9, y + 6], fill=hexc('#ffffff', 150)); d.ellipse([x + 7, y - 4, x + 13, y + 2], fill=hexc('#ffffff', 110))
def p_crystal(col='#7ad0f0'):
    def f(d, x, y):
        d.ellipse([x, y + 4, x + 15, y + 15], fill=hexc(col, 46)); d.polygon([(x + 7, y - 4), (x + 3, y + 4), (x + 4, y + 13), (x + 10, y + 13), (x + 11, y + 4)], fill=col, outline='#22324a'); d.line([x + 6, y, x + 6, y + 10], fill='#ffffff')
        d.polygon([(x + 12, y + 3), (x + 10, y + 8), (x + 11, y + 13), (x + 14, y + 13), (x + 15, y + 8)], fill=col, outline='#22324a')
    return f
def p_stalag(d, x, y):
    d.polygon([(x + 3, y + 14), (x + 7, y - 2), (x + 12, y + 14)], fill='#6e6888', outline='#231f30'); d.line([x + 6, y + 4, x + 5, y + 12], fill='#8a84a8')
def p_bigtree(d, x, y):       # 4x4
    d.ellipse([x + 4, y + 50, x + 60, y + 66], fill=(0, 0, 0, 60)); d.rectangle([x + 24, y + 30, x + 40, y + 62], fill='#7a4f2a', outline='#3c2616'); d.line([x + 29, y + 34, x + 29, y + 60], fill='#9a6a3a'); d.line([x + 35, y + 40, x + 35, y + 60], fill='#5a3a1a')
    d.ellipse([x - 6, y - 14, x + 70, y + 42], fill='#2f8f3a', outline='#1c5a2a'); d.ellipse([x + 2, y - 10, x + 44, y + 22], fill='#4fb24a'); d.ellipse([x + 8, y - 6, x + 28, y + 8], fill='#7fd868')
    for (a, b) in [(10, 28), (54, 18), (38, 32), (22, 12), (58, 30), (46, 4)]: d.ellipse([x + a - 2, y + b - 2, x + a + 2, y + b + 2], fill='#ff9ac4', outline='#9c3f6c')
    d.rectangle([x + 28, y + 46, x + 36, y + 62], fill='#1a1420', outline='#3c2616')
def p_oak(d, x, y):           # 4x3
    d.ellipse([x + 4, y + 36, x + 60, y + 50], fill=(0, 0, 0, 60)); d.rectangle([x + 22, y + 18, x + 42, y + 46], fill='#8a5a30', outline='#3c2616')
    d.rectangle([x + 28, y + 26, x + 36, y + 38], fill='#e8a83a', outline='#8a5a10'); d.line([x + 30, y + 28, x + 30, y + 36], fill='#fff0a0')
    d.ellipse([x - 4, y - 16, x + 68, y + 28], fill='#3f9a3a', outline='#1c5a2a'); d.ellipse([x + 4, y - 12, x + 40, y + 12], fill='#5fc04a'); d.ellipse([x + 10, y - 8, x + 26, y + 2], fill='#8fe070')
def p_sunflower(d, x, y):
    d.line([x + 8, y + 15, x + 8, y - 2], fill='#2f7a2c', width=2); d.polygon([(x + 8, y + 8), (x + 2, y + 4), (x + 6, y + 10)], fill='#4fae48'); d.polygon([(x + 8, y + 6), (x + 14, y + 2), (x + 10, y + 8)], fill='#4fae48')
    d.ellipse([x + 1, y - 14, x + 15, y], fill='#ffd21a', outline='#8a5a10'); d.ellipse([x + 5, y - 10, x + 11, y - 4], fill='#7a4a1a')
def p_cabbage(d, x, y):       # 3x2
    d.rectangle([x, y + 2, x + 47, y + 31], fill='#8a6a44', outline='#5a3a1a')
    for r in range(2):
        d.line([x + 1, y + 16, x + 46, y + 16], fill='#6a4a2a')
        for c in range(3):
            cx, cy = x + 8 + c * 16, y + 10 + r * 14
            d.ellipse([cx - 6, cy - 5, cx + 6, cy + 5], fill='#8fd060', outline='#2f6a1a'); d.ellipse([cx - 3, cy - 3, cx + 3, cy + 2], fill='#c8f0a0'); d.arc([cx - 6, cy - 5, cx + 6, cy + 5], 200, 320, fill='#5fae42')
    d.point((x + 24, y + 6), fill='#ffffff'); d.point((x + 26, y + 5), fill='#ffffff')
def p_fountain(d, x, y):      # 2x2
    d.ellipse([x + 1, y + 6, x + 30, y + 30], fill='#b8c0d0', outline=OUT); d.ellipse([x + 4, y + 9, x + 27, y + 26], fill='#4aa3e6'); d.ellipse([x + 7, y + 11, x + 20, y + 18], fill='#8fd0f6')
    d.rectangle([x + 14, y + 4, x + 17, y + 18], fill='#d8deea', outline=OUT); d.ellipse([x + 10, y, x + 21, y + 7], fill='#d8deea', outline=OUT); d.line([x + 15, y - 3, x + 15, y + 1], fill='#bfe6ff'); d.line([x + 11, y + 2, x + 9, y + 8], fill='#bfe6ff'); d.line([x + 20, y + 2, x + 22, y + 8], fill='#bfe6ff')
def p_board(d, x, y):
    d.rectangle([x + 1, y - 6, x + 14, y + 7], fill='#b98a50', outline='#5a3a1a'); d.rectangle([x + 3, y - 4, x + 7, y + 1], fill='#fff8e0'); d.rectangle([x + 9, y - 4, x + 12, y - 1], fill='#ffe0e0'); d.rectangle([x + 9, y + 1, x + 12, y + 5], fill='#e0f0ff'); d.rectangle([x + 3, y + 3, x + 7, y + 5], fill='#e8ffe0')
    d.rectangle([x + 2, y + 7, x + 4, y + 14], fill='#7a4f2a'); d.rectangle([x + 11, y + 7, x + 13, y + 14], fill='#7a4f2a')
def p_bench(items):           # 3x1 実験台
    def f(d, x, y):
        d.rectangle([x, y + 2, x + 47, y + 15], fill='#c8a878', outline=OUT); d.rectangle([x + 1, y + 10, x + 46, y + 14], fill='#a8885a'); d.line([x + 2, y + 4, x + 45, y + 4], fill='#e0c498')
        for i, (kind, col) in enumerate(items):
            bx = x + 5 + i * 13
            if kind == 'beaker': d.rectangle([bx, y - 5, bx + 7, y + 6], fill='#eaf6ff', outline='#33405a'); d.rectangle([bx + 1, y, bx + 6, y + 5], fill=col)
            elif kind == 'flask': d.polygon([(bx + 2, y - 7), (bx + 5, y - 7), (bx + 5, y - 2), (bx + 8, y + 6), (bx - 1, y + 6), (bx + 2, y - 2)], fill='#eaf6ff', outline='#33405a'); d.polygon([(bx + 1, y + 2), (bx + 6, y + 2), (bx + 7, y + 5), (bx, y + 5)], fill=col)
            elif kind == 'tube':
                for k in range(3): d.rectangle([bx + k * 3, y - 6, bx + k * 3 + 1, y + 5], fill=col, outline='#33405a')
            elif kind == 'dish': d.ellipse([bx - 1, y - 1, bx + 9, y + 5], fill='#f4f4fa', outline='#33405a'); d.point((bx + 3, y + 1), fill='#ffffff'); d.point((bx + 5, y + 2), fill='#dfe6ee'); d.rectangle([bx + 2, y + 5, bx + 6, y + 7], fill='#ff7a1a')
            elif kind == 'paper': d.rectangle([bx, y - 2, bx + 2, y + 5], fill='#e0452c', outline='#33405a'); d.rectangle([bx + 5, y - 2, bx + 7, y + 5], fill='#3f7fd0', outline='#33405a')
            elif kind == 'metal': d.rectangle([bx, y - 5, bx + 7, y + 6], fill='#eaf6ff', outline='#33405a'); d.rectangle([bx + 1, y - 1, bx + 6, y + 5], fill='#d8f0c0'); d.rectangle([bx + 2, y + 1, bx + 5, y + 4], fill='#c4ccd8'); d.point((bx + 3, y - 3), fill='#ffffff'); d.point((bx + 5, y - 6), fill='#ffffff')
    return f
def p_vat(col):               # 2x2
    def f(d, x, y):
        d.ellipse([x + 1, y + 10, x + 30, y + 31], fill=(0, 0, 0, 50)); d.ellipse([x + 1, y + 3, x + 30, y + 28], fill='#8a94a6', outline=OUT); d.ellipse([x + 4, y + 5, x + 27, y + 22], fill=col, outline='#33405a')
        d.ellipse([x + 8, y + 8, x + 16, y + 12], fill=hexc('#ffffff', 120)); d.ellipse([x + 18, y + 14, x + 21, y + 17], fill=hexc('#ffffff', 150))
    return f
def p_shelf(d, x, y):         # かべの たな（1マス）
    d.rectangle([x + 1, y + 2, x + 14, y + 13], fill='#6a5a8a', outline='#231f30'); d.line([x + 1, y + 8, x + 14, y + 8], fill='#231f30')
    for i, c in enumerate(['#5fd35a', '#ff8a4a', '#4fd0e8', '#ffd21a']): d.rectangle([x + 3 + i * 3, y + 4 + (i % 2) * 6, x + 4 + i * 3, y + 7 + (i % 2) * 5], fill=c)
def p_pillar(col=('#c8b8a8', '#8a7a6a')):
    def f(d, x, y):
        d.ellipse([x + 1, y + 10, x + 14, y + 15], fill=(0, 0, 0, 70)); d.rectangle([x + 3, y - 12, x + 12, y + 12], fill=col[0], outline=OUT); d.line([x + 5, y - 10, x + 5, y + 10], fill='#ffffff'); d.line([x + 10, y - 10, x + 10, y + 10], fill=col[1])
        d.rectangle([x + 1, y - 15, x + 14, y - 11], fill=col[0], outline=OUT); d.rectangle([x + 1, y + 10, x + 14, y + 14], fill=col[1], outline=OUT)
    return f
def p_brazier(d, x, y):
    d.ellipse([x + 1, y + 10, x + 14, y + 15], fill=(0, 0, 0, 70)); d.polygon([(x + 2, y + 4), (x + 13, y + 4), (x + 10, y + 13), (x + 5, y + 13)], fill='#5a4a40', outline=OUT); d.ellipse([x + 1, y + 1, x + 14, y + 6], fill='#3a2a24', outline=OUT)
    d.polygon([(x + 7, y - 10), (x + 3, y - 1), (x + 5, y + 3), (x + 10, y + 3), (x + 12, y - 2)], fill='#ff7a1a', outline='#a02a10'); d.polygon([(x + 7, y - 5), (x + 5, y), (x + 9, y + 1)], fill='#ffe24a')
def p_candle(d, x, y):        # 1x2
    d.ellipse([x + 1, y + 26, x + 14, y + 31], fill=(0, 0, 0, 70)); d.rectangle([x + 3, y + 8, x + 12, y + 29], fill='#f4f0e0', outline=OUT); d.line([x + 5, y + 10, x + 5, y + 27], fill='#ffffff'); d.line([x + 4, y + 12, x + 4, y + 16], fill='#dcd4c0')
    d.line([x + 7, y + 8, x + 7, y + 5], fill='#33231a'); d.polygon([(x + 7, y - 8), (x + 3, y + 1), (x + 5, y + 6), (x + 10, y + 6), (x + 12, y + 1)], fill='#ffb03a', outline='#c8551a'); d.polygon([(x + 7, y - 3), (x + 5, y + 2), (x + 7, y + 5), (x + 9, y + 2)], fill='#fff6a0'); d.rectangle([x + 7, y + 3, x + 8, y + 5], fill='#4a8fe0')
def p_jar(d, x, y):
    d.ellipse([x + 2, y + 10, x + 13, y + 15], fill=(0, 0, 0, 60)); d.rounded_rectangle([x + 2, y - 4, x + 13, y + 13], 3, fill=hexc('#dff2ff', 190), outline='#33405a'); d.rectangle([x + 4, y - 6, x + 11, y - 4], fill='#8a94a6', outline='#33405a')
    d.rectangle([x + 7, y + 5, x + 8, y + 11], fill='#f4f0e0'); d.polygon([(x + 7, y), (x + 6, y + 4), (x + 9, y + 4)], fill='#ffb03a')
def p_cyl(col, mark):
    def f(d, x, y):
        d.ellipse([x + 2, y + 10, x + 13, y + 15], fill=(0, 0, 0, 60)); d.rounded_rectangle([x + 3, y - 10, x + 12, y + 13], 4, fill=col, outline=OUT); d.line([x + 5, y - 6, x + 5, y + 10], fill='#ffffff'); d.rectangle([x + 6, y - 14, x + 9, y - 10], fill='#8a94a6', outline=OUT)
        d.rectangle([x + 5, y - 2, x + 10, y + 4], fill='#ffffff'); d.text((x + 6, y - 3), mark, fill='#22324a')
    return f
def p_beakerbig(col):
    def f(d, x, y):
        d.ellipse([x + 1, y + 10, x + 14, y + 15], fill=(0, 0, 0, 60)); d.rectangle([x + 2, y - 4, x + 13, y + 13], fill='#eaf6ff', outline='#33405a'); d.rectangle([x + 3, y + 3, x + 12, y + 12], fill=col); d.line([x + 4, y - 2, x + 4, y + 2], fill='#ffffff')
    return f
def p_balloon(d, x, y):
    d.line([x + 8, y + 14, x + 8, y + 2], fill='#dfe6ee'); d.ellipse([x + 2, y - 12, x + 14, y + 3], fill='#ff8fb8', outline='#9c3f6c'); d.ellipse([x + 4, y - 9, x + 7, y - 5], fill='#ffd0e4'); d.rectangle([x + 6, y + 12, x + 10, y + 15], fill='#8a94a6', outline=OUT)
def p_wool(d, x, y):
    d.ellipse([x + 1, y + 9, x + 14, y + 15], fill=(0, 0, 0, 60)); d.ellipse([x + 1, y + 6, x + 14, y + 13], fill='#f4f4fa', outline='#33405a'); d.ellipse([x + 4, y + 2, x + 11, y + 9], fill='#6a7486', outline=OUT)
    for (a, b) in [(5, 4), (8, 3), (10, 6), (6, 7)]: d.point((x + a, y + b), fill='#ffb03a')
    d.point((x + 12, y), fill='#ffe24a'); d.point((x + 3, y + 1), fill='#ffe24a')
def p_balance(d, x, y):       # 3x2
    d.ellipse([x + 4, y + 24, x + 44, y + 31], fill=(0, 0, 0, 60)); d.rectangle([x + 8, y + 24, x + 39, y + 29], fill='#5a6474', outline=OUT); d.rectangle([x + 22, y + 4, x + 25, y + 24], fill='#c4ccd8', outline=OUT)
    d.line([x + 4, y + 9, x + 43, y + 5], fill='#ffd21a', width=2); d.line([x + 4, y + 9, x + 43, y + 5], fill='#8a5a10')
    for (px_, py_) in [(6, 10), (41, 6)]:
        d.line([x + px_, y + py_, x + px_ - 4, y + py_ + 9], fill='#8a94a6'); d.line([x + px_, y + py_, x + px_ + 4, y + py_ + 9], fill='#8a94a6'); d.ellipse([x + px_ - 7, y + py_ + 8, x + px_ + 7, y + py_ + 13], fill='#dfe6ee', outline=OUT)
    d.rectangle([x + 3, y + 13, x + 8, y + 18], fill='#c8935a', outline=OUT); d.rectangle([x + 39, y + 10, x + 41, y + 14], fill='#5a6474'); d.rectangle([x + 42, y + 11, x + 44, y + 14], fill='#5a6474')
def p_mcyl(d, x, y):          # 2x3 メスシリンダー
    d.ellipse([x + 2, y + 40, x + 29, y + 47], fill=(0, 0, 0, 60)); d.rectangle([x + 6, y + 40, x + 25, y + 44], fill='#8a94a6', outline=OUT)
    d.rectangle([x + 10, y - 4, x + 21, y + 40], fill='#eaf6ff', outline='#33405a'); d.rectangle([x + 11, y + 14, x + 20, y + 39], fill='#7ad0f0'); d.arc([x + 11, y + 11, x + 20, y + 17], 0, 180, fill='#33405a')
    for k in range(8): d.line([x + 17 if k % 2 else x + 15, y + k * 5, x + 20, y + k * 5], fill='#4a5a70')
    d.polygon([(x + 9, y - 4), (x + 6, y - 7), (x + 10, y - 6)], fill='#eaf6ff', outline='#33405a')
def p_burner(d, x, y):        # 2x3 ガスバーナー
    d.ellipse([x + 2, y + 40, x + 29, y + 47], fill=(0, 0, 0, 60)); d.ellipse([x + 3, y + 34, x + 28, y + 45], fill='#5a6474', outline=OUT)
    d.rectangle([x + 12, y + 10, x + 19, y + 38], fill='#c4ccd8', outline=OUT); d.line([x + 14, y + 12, x + 14, y + 36], fill='#ffffff')
    d.rectangle([x + 10, y + 24, x + 21, y + 27], fill='#ffd21a', outline=OUT); d.rectangle([x + 10, y + 30, x + 21, y + 33], fill='#e0452c', outline=OUT)
    d.polygon([(x + 15, y - 14), (x + 10, y + 2), (x + 12, y + 10), (x + 19, y + 10), (x + 21, y + 2)], fill='#4a8fe0', outline='#22324a'); d.polygon([(x + 15, y - 6), (x + 13, y + 4), (x + 15, y + 9), (x + 18, y + 4)], fill='#bfe6ff')
    d.line([x + 21, y + 38, x + 31, y + 42], fill='#e0452c', width=2)
def p_ice(d, x, y):           # 2x2 氷と 温度計
    d.ellipse([x + 1, y + 24, x + 30, y + 31], fill=(0, 0, 0, 60)); d.polygon([(x + 2, y + 12), (x + 8, y + 6), (x + 22, y + 6), (x + 22, y + 22), (x + 16, y + 28), (x + 2, y + 28)], fill='#bfe6ff', outline='#33405a'); d.line([x + 2, y + 12, x + 16, y + 12], fill='#33405a'); d.line([x + 16, y + 12, x + 16, y + 28], fill='#33405a'); d.line([x + 16, y + 12, x + 22, y + 6], fill='#33405a'); d.line([x + 5, y + 15, x + 9, y + 15], fill='#ffffff')
    d.rectangle([x + 25, y - 4, x + 28, y + 24], fill='#ffffff', outline=OUT); d.rectangle([x + 26, y + 10, x + 27, y + 23], fill='#e0452c'); d.ellipse([x + 24, y + 22, x + 29, y + 28], fill='#e0452c', outline=OUT)
def p_ball(d, x, y):          # 2x1 金属の玉と輪
    d.ellipse([x + 1, y + 10, x + 30, y + 15], fill=(0, 0, 0, 60)); d.line([x + 2, y + 13, x + 9, y + 5], fill='#8a5a30', width=2); d.ellipse([x + 7, y - 2, x + 15, y + 6], fill=None, outline='#c4ccd8', width=2)
    d.line([x + 29, y + 13, x + 23, y + 5], fill='#8a5a30', width=2); d.ellipse([x + 17, y - 3, x + 25, y + 5], fill='#ffb03a', outline=OUT); d.point((x + 19, y - 1), fill='#ffffff')
def p_hotbeaker(d, x, y):
    d.ellipse([x + 1, y + 10, x + 14, y + 15], fill=(0, 0, 0, 60)); d.rectangle([x + 2, y - 2, x + 13, y + 11], fill='#eaf6ff', outline='#33405a'); d.rectangle([x + 3, y + 2, x + 12, y + 10], fill='#8fd0f6')
    d.arc([x + 4, y + 3, x + 11, y + 9], 180, 360, fill='#e0452c'); d.polygon([(x + 11, y + 6), (x + 9, y + 5), (x + 12, y + 4)], fill='#e0452c'); d.rectangle([x + 4, y + 11, x + 11, y + 13], fill='#ff7a1a'); d.line([x + 9, y - 6, x + 6, y + 6], fill='#c4ccd8', width=2)
def p_gear(d, x, y):
    for a in range(0, 360, 45): d.line([x + 8, y + 8, x + 8 + 7 * math.cos(math.radians(a)), y + 8 + 7 * math.sin(math.radians(a))], fill='#6a7486', width=3)
    d.ellipse([x + 3, y + 3, x + 13, y + 13], fill='#8a94a6', outline='#33405a'); d.ellipse([x + 6, y + 6, x + 10, y + 10], fill='#33405a')
def p_volcano(d, x, y):       # 6x4
    d.polygon([(x - 4, y + 64), (x + 30, y + 6), (x + 66, y + 6), (x + 100, y + 64)], fill='#6a4a3e', outline=OUT); d.polygon([(x + 50, y + 8), (x + 66, y + 8), (x + 96, y + 62), (x + 60, y + 62)], fill='#523830')
    d.polygon([(x + 30, y + 6), (x + 66, y + 6), (x + 58, y + 16), (x + 48, y + 26), (x + 40, y + 16)], fill='#ff7a1a', outline='#a02a10'); d.line([x + 46, y + 26, x + 42, y + 56], fill='#ff9a2a', width=2); d.line([x + 54, y + 18, x + 62, y + 48], fill='#ffb84a', width=2)
    for (a, b, r) in [(44, -4, 8), (56, -12, 10), (40, -18, 7)]: d.ellipse([x + a - r, y + b - r, x + a + r, y + b + r], fill='#c9c9d6', outline='#77778a')
def p_lighthouse(d, x, y):    # 2x4
    d.polygon([(x - 2, y + 62), (x + 4, y + 52), (x + 27, y + 52), (x + 33, y + 62)], fill='#6f7388', outline=OUT)
    d.polygon([(x + 6, y + 54), (x + 9, y + 10), (x + 22, y + 10), (x + 25, y + 54)], fill='#f4f4fa', outline=OUT)
    for b in (18, 32, 46): d.polygon([(x + 8, y + b), (x + 23, y + b), (x + 24, y + b + 6), (x + 7, y + b + 6)], fill='#e0452c')
    d.rectangle([x + 8, y, x + 23, y + 10], fill='#ffe24a', outline=OUT); d.polygon([(x + 6, y), (x + 15, y - 9), (x + 25, y)], fill='#e0452c', outline=OUT); d.rectangle([x + 13, y + 44, x + 18, y + 54], fill='#7a4f2a', outline=OUT)
    d.polygon([(x + 23, y + 2), (x + 60, y - 8), (x + 60, y + 12)], fill=hexc('#fff6a0', 60))
def p_telescope(d, x, y):
    d.line([x + 8, y + 14, x + 3, y + 4], fill='#6a7486'); d.line([x + 8, y + 14, x + 13, y + 4], fill='#6a7486'); d.line([x + 8, y + 14, x + 8, y + 2], fill='#6a7486')
    d.line([x + 2, y + 4, x + 14, y - 6], fill='#dfe6ee', width=4); d.line([x + 2, y + 4, x + 14, y - 6], fill='#33405a'); d.ellipse([x + 12, y - 9, x + 16, y - 4], fill='#7ad0f0', outline=OUT)
def p_throne(d, x, y):        # 4x2
    d.polygon([(x + 4, y + 30), (x + 10, y - 10), (x + 54, y - 10), (x + 60, y + 30)], fill='#2a1a3e', outline='#b06aff'); d.polygon([(x + 22, y - 10), (x + 32, y - 26), (x + 42, y - 10)], fill='#4a2a7a', outline='#b06aff')
    for a in (14, 50): d.polygon([(x + a - 4, y - 10), (x + a, y - 20), (x + a + 4, y - 10)], fill='#4a2a7a', outline='#b06aff')

def p_banner(d, x, y):
    d.rectangle([x + 3, y + 1, x + 12, y + 14], fill='#c8351f', outline='#2a1010'); d.polygon([(x + 3, y + 14), (x + 7, y + 11), (x + 12, y + 14)], fill='#6a2a24')
    d.polygon([(x + 7, y + 3), (x + 5, y + 8), (x + 7, y + 10), (x + 10, y + 8)], fill='#ffd21a'); d.line([x + 2, y + 1, x + 13, y + 1], fill='#ffd21a')
def p_urn(d, x, y):
    d.ellipse([x + 2, y + 10, x + 13, y + 15], fill=(0, 0, 0, 70)); d.ellipse([x + 2, y + 1, x + 13, y + 14], fill='#b8703a', outline=OUT); d.rectangle([x + 5, y - 2, x + 10, y + 2], fill='#d8904a', outline=OUT); d.line([x + 4, y + 6, x + 11, y + 6], fill='#ffd21a'); d.line([x + 5, y + 4, x + 5, y + 10], fill='#e8b070')
def p_pipe(d, x, y):
    d.rectangle([x, y + 5, x + 15, y + 9], fill='#8a94a6', outline='#1c2430'); d.line([x, y + 6, x + 15, y + 6], fill='#c4ccd8'); d.rectangle([x + 6, y + 3, x + 9, y + 11], fill='#5a6474', outline='#1c2430'); d.ellipse([x + 5, y, x + 10, y + 4], fill='#e0452c', outline='#1c2430')
def p_crate(d, x, y):
    d.ellipse([x + 1, y + 11, x + 14, y + 15], fill=(0, 0, 0, 70)); d.rectangle([x + 1, y, x + 14, y + 13], fill='#b98a50', outline=OUT); d.line([x + 1, y, x + 14, y + 13], fill='#8a6234'); d.line([x + 14, y, x + 1, y + 13], fill='#8a6234'); d.rectangle([x + 1, y, x + 14, y + 2], fill='#d0a468', outline=OUT)
def p_console(d, x, y):       # 2x1
    d.rectangle([x + 1, y - 2, x + 30, y + 13], fill='#4a5a70', outline=OUT); d.rectangle([x + 3, y, x + 16, y + 7], fill='#1c2430', outline='#8aa0b8')
    for i in range(4): d.line([x + 5 + i * 3, y + 6, x + 5 + i * 3, y + 6 - (2 + (i * 7) % 5)], fill='#7ae05a')
    for i, c in enumerate(['#e0452c', '#ffd21a', '#7ae05a', '#4aa8ff']): d.ellipse([x + 19 + (i % 2) * 5, y + (i // 2) * 5, x + 22 + (i % 2) * 5, y + 3 + (i // 2) * 5], fill=c, outline=OUT)
def hazard(m, x0, y0, x1, y1):
    d = m.d; X0, Y0, X1, Y1 = x0 * T - 3, y0 * T - 3, (x1 + 1) * T + 2, (y1 + 1) * T + 2
    for i in range(X0, X1, 6): d.line([i, Y0, min(i + 2, X1), Y0], fill='#ffd21a'); d.line([i, Y1, min(i + 2, X1), Y1], fill='#ffd21a')
    for i in range(Y0, Y1, 6): d.line([X0, i, X0, min(i + 2, Y1)], fill='#ffd21a'); d.line([X1, i, X1, min(i + 2, Y1)], fill='#ffd21a')

# =====================================================================
def town():
    m = Map('town', 'はじまりの町', 30, 22, seed=11); m.bgm = 'town'; m.fx = 'town'
    m.path([(14, 0, 15, 18), (4, 10, 25, 11), (11, 8, 18, 13), (5, 8, 5, 10), (21, 8, 21, 10), (5, 16, 5, 17), (5, 17, 14, 18), (15, 17, 21, 18), (21, 16, 21, 17)])
    m.water([('e', 25.5, 19.3, 2.4, 1.3)])
    m.house(3, 4, 5, 4, 2, wall='#f2f2f8', roof='#4a8fe0', style='dome', sign='flask', act='lab')
    m.house(19, 5, 4, 3, 2, style='awning', sign='coin', act='shop')
    m.house(4, 13, 4, 3, 1, roof='#c8503c', sign='home', act='room')
    m.house(20, 13, 4, 3, 1, roof='#3f9a6a', sign='book', act='lib')
    m.prop(14, 10, 2, 2, p_fountain)
    m.prop(12, 7, 1, 1, p_board); m.ent('door', 12, 7, act='rec')
    m.sign(16, 2, '北の門　↑　サイエンシアの フィールド')
    m.lamp(10, 9); m.lamp(19, 9); m.lamp(12, 16); m.lamp(17, 16)
    m.fence(8, 12, 13); m.keep(8, 14, 12, 16)
    for y in (14, 15, 16):
        for x in range(8, 13): m.flower(x, y, n=4)
    for id, spr, nm, x, y in [('hakase', 'hakase', 'はかせ', 7, 8), ('mama', 'mama', 'お母さん', 7, 16), ('shopm', 'shop', 'ばいてんの おじさん', 19, 8), ('girl', 'girl', 'ミナ', 10, 12), ('kid', 'kid', 'ケン', 17, 15), ('elder', 'elder', 'ものしり ばあさん', 22, 19), ('guard', 'guard', '門番', 13, 2)]:
        m.ent('npc', x, y, id=id, spr=spr, name=nm)
    exits(m, [(14, 0), (15, 0)])
    for (x, y) in [(9, 5), (11, 4), (17, 4), (25, 4), (26, 7), (27, 13), (2, 9), (9, 19), (18, 19), (3, 19), (12, 20), (27, 16), (2, 12), (25, 9)]: m.tree(x, y, 'p' if (x + y) % 3 == 0 else 't')
    m.border(2, pine=.5)
    m.fill_free(.10, lambda x, y: m.flower(x, y, n=2)); m.fill_free(.12, m.tuft)
    m.spawn = {'def': [15, 14], 'map': [14, 2], 'lab': [5, 8], 'shop': [21, 8], 'room': [5, 16], 'lib': [21, 16], 'rec': [12, 8]}
    return m

def b1():
    m = Map('b1', '植物の森', 30, 24, pal=('#5cb048', '#4a9a3a', '#7cc864'), seed=21); m.fx = 'leaf'
    m.path([(14, 18, 15, 23), (8, 17, 15, 18), (8, 11, 9, 18), (4, 10, 21, 11), (20, 7, 21, 11), (14, 7, 21, 8), (14, 5, 15, 8), (16, 20, 25, 21), (24, 15, 25, 21)], col=('#e4d090', '#bc9c5a', '#d0b878'))
    m.water([('h', 2, 11, 14.5, 3, 11, 5), ('e', 12.3, 14.6, 1.6, 1.3)]); m.bridge(8, 14, 9, 14)
    m.keep(22, 14, 27, 19); m.keep(13, 4, 16, 4)
    m.prop(13, 0, 4, 4, p_bigtree); m.ent('boss', 14, 4, w=2); gate(m, [(14, 6), (15, 6)])
    obs(m, 'b1o1', 11, 16, '葉の うら', '葉の うらには 気孔（きこう）が 多い。ここから 水が 水蒸気に なって 出ていくことを「蒸散」という。', p_plant())
    obs(m, 'b1o2', 23, 14, '日光と 葉', '葉の 葉緑体に 日光が 当たると、水と 二酸化炭素から でんぷんと 酸素が できる。これが「光合成」。', p_plant('#7fd868'))
    obs(m, 'b1o3', 17, 12, '落ちていた たね', 'インゲンマメの たねは、子葉に 養分を たくわえている。イネや トウモロコシは はいにゅうに たくわえる。', p_seed)
    obs(m, 'b1o4', 7, 16, 'アブラナの 花', 'アブラナの 花は、花びら 4まい・おしべ 6本・めしべ 1本・がく 4まい。', p_plant('#4fb24a', '#ffe24a'))
    obs(m, 'b1o5', 22, 9, '木の 根もと', 'ホウセンカや アブラナ（双子葉類）は 主根と 側根。イネや トウモロコシ（単子葉類）は ひげ根。', p_root)
    m.ent('chest', 26, 15, id='b1c1', item='c4'); m.ent('chest', 4, 9, id='b1c2', gold=120)
    m.ent('npc', 16, 19, id='b1n', spr='res1', name='森の 研究員')
    mons(m, [(12, 17), (9, 12), (16, 10), (20, 9), (23, 17), (19, 20)])
    m.stump(26, 18); m.stump(22, 18)
    for (x, y) in [(23, 16), (26, 17), (25, 14)]: m.mushroom(x, y)
    exits(m, [(14, 23), (15, 23)])
    for y in range(m.r):
        for x in range(m.c):
            if not m.res[y, x] and m.rnd.random() < .25: m.flower(x, y, cols=('#ffe24a', '#ffffff', '#ff8fb8'), n=1)
    m.border(2, pine=.3, gaps=((14, 23), (15, 23)))
    m.forest([(x, y) for y in range(2, m.r - 2) for x in range(2, m.c - 2)], .82, .25)
    m.spawn = {'def': [14, 21]}
    return m

def b2():
    m = Map('b2', 'こん虫の原っぱ', 30, 24, pal=('#86d058', '#6fba48', '#a8e678'), seed=31); m.fx = 'butterfly'
    m.path([(14, 18, 15, 23), (6, 17, 23, 18), (6, 8, 7, 18), (6, 8, 23, 9), (22, 8, 23, 18), (14, 4, 15, 9)], col=('#eedc9c', '#c8aa66', '#dcc486'))
    m.water([('e', 15, 13.2, 3.0, 2.0)])
    m.prop(13, 0, 4, 3, p_oak); m.keep(13, 3, 16, 3); m.ent('boss', 14, 3, w=2); gate(m, [(14, 5), (15, 5)])
    m.prop(9, 11, 3, 2, p_cabbage)
    for x in (18, 19, 20): m.prop(x, 12, 1, 1, p_sunflower)
    obs(m, 'b2o1', 19, 15, 'バッタ', 'こん虫の 体は 頭・むね・はらの 3つ。あしは 6本とも むねに ついている。', p_hopper)
    obs(m, 'b2o2', 25, 12, 'さなぎ', 'チョウ・カブトムシ・ハチは 卵→幼虫→さなぎ→成虫（完全変態）。バッタ・トンボ・セミは さなぎに ならない（不完全変態）。', p_pupa)
    obs(m, 'b2o3', 10, 12, 'キャベツ畑', 'モンシロチョウは キャベツなど アブラナ科の 葉の うらに 卵を うむ。幼虫（アオムシ）は その葉を 食べる。')
    obs(m, 'b2o4', 4, 13, 'かれ草の 中', '冬ごしの すがた：カマキリは 卵、アゲハは さなぎ、カブトムシは 幼虫、テントウムシは 成虫。', p_dry)
    obs(m, 'b2o5', 15, 16, '池の メダカ', 'メダカの オスは、背びれに 切れこみが あり、しりびれが 平行四辺形に 近い。メスの しりびれは 後ろが せまい。', p_puddle)
    m.ent('chest', 26, 5, id='b2c1', item='c3'); m.ent('chest', 3, 20, id='b2c2', gold=120)
    m.ent('npc', 17, 20, id='b2n', spr='kid', name='虫とりの 子')
    mons(m, [(10, 17), (7, 13), (12, 8), (22, 12), (19, 17), (15, 10)])
    for (x, y) in [(4, 5), (26, 9), (10, 5), (21, 21), (25, 19), (4, 17), (20, 4), (26, 15), (9, 21), (3, 9), (11, 3), (19, 3)]: m.tree(x, y)
    m.stump(24, 15); m.stump(20, 6)
    for (x0, y0, x1, y1) in [(9, 14, 12, 15), (17, 14, 21, 15), (9, 4, 12, 6), (24, 17, 26, 18), (3, 14, 4, 16), (17, 5, 19, 6)]:
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if not m.res[y, x]: m.tallgrass(x, y); m.res[y, x] = False
    exits(m, [(14, 23), (15, 23)])
    m.border(2, pine=.1, gaps=((14, 23), (15, 23)))
    m.fill_free(.5, lambda x, y: m.flower(x, y, n=2)); m.fill_free(.1, m.tuft)
    m.spawn = {'def': [14, 21]}
    return m

def b3():
    m = Map('b3', 'ミクロのどうくつ', 30, 24, pal=('#2a2638', '#343046', '#3e3a52'), seed=41, solid=True); m.fx = 'cave'
    FL = ('#5a5470', '#4a445e', '#6e6888')
    m.floor([(14, 19, 15, 23), (9, 15, 20, 19), (9, 10, 10, 15), (5, 6, 13, 10), (13, 7, 19, 8), (19, 5, 25, 11), (22, 11, 23, 15), (20, 14, 26, 19), (15, 4, 15, 7), (13, 1, 17, 4)], col=FL)
    m.walls(('#2a2638', '#3e3a52', '#46425c'), ('#463f5c', '#57506e', '#231f30'), '#7a739a')
    m.res[:] = m.solid
    m.water([('e', 22.5, 8, 1.9, 1.4)], col=('#2f6ab0', '#7ad0f0', '#4a8ad0'))
    m.ent('boss', 14, 2, w=2); gate(m, [(15, 6)])
    obs(m, 'b3o1', 6, 6, '大きな ほね', 'ほねと ほねの つなぎ目を「関節」という。うでを まげるとき、内がわの 筋肉が ちぢみ、外がわの 筋肉が ゆるむ。', p_bone)
    obs(m, 'b3o2', 11, 6, 'けんび鏡', 'けんび鏡は、接眼レンズ→対物レンズの 順に つけ、まず いちばん 低い 倍率で 見る。倍率＝接眼レンズ × 対物レンズ。', p_scope)
    obs(m, 'b3o3', 20, 10, '水たまりの 生き物', 'ミジンコや ゾウリムシは 自分で 動く。ミカヅキモや アオミドロは 緑色（葉緑体）を もち、光合成を する。', p_puddle)
    obs(m, 'b3o4', 25, 17, '心ぞうの 形の 岩', '心ぞうは 4つの へや。血液を 全身に 送り出すのは 左心室で、かべが いちばん あつい。', p_heart)
    obs(m, 'b3o5', 10, 16, '風の ふく あな', 'はい（肺）の 中の 肺ほうで、酸素を とり入れ 二酸化炭素を 出す。はく息には 二酸化炭素と 水蒸気が 多い。', p_vent)
    obs(m, 'b3o6', 12, 19, '白い かたまり', 'だ液の アミラーゼは でんぷんを 分解する。養分は 小腸の 柔毛（じゅうもう）から 吸収される。', p_starch)
    m.ent('chest', 25, 11, id='b3c1', item='c2'); m.ent('chest', 5, 9, id='b3c2', gold=150)
    m.ent('npc', 17, 16, id='b3n', spr='res2', name='たんけん家')
    mons(m, [(12, 17), (16, 18), (8, 8), (11, 9), (21, 6), (23, 16)])
    for (x, y, c) in [(20, 19, '#7ad0f0'), (18, 15, '#b06aff'), (5, 10, '#7ad0f0'), (13, 6, '#7ae05a'), (25, 5, '#b06aff'), (19, 11, '#7ad0f0'), (26, 14, '#7ae05a'), (9, 19, '#b06aff')]: m.prop(x, y, 1, 1, p_crystal(c))
    for (x, y) in [(13, 10), (19, 5), (20, 14), (17, 1), (13, 1)]: m.prop(x, y, 1, 1, p_stalag)
    for (x, y) in [(10, 18), (15, 16), (19, 17), (7, 9), (9, 7), (24, 9), (22, 18), (24, 15), (16, 3), (14, 21), (10, 12)]: m.mushroom(x, y, m.rnd.choice(['#7ad0f0', '#b06aff', '#7ae05a']), glow=True)
    exits(m, [(14, 23), (15, 23)])
    m.spawn = {'def': [14, 21]}
    return m

def e1():
    m = Map('e1', '星ふる丘', 30, 24, pal=('#2f6a5e', '#27584e', '#3f8274'), seed=51); m.fx = 'night'
    d = m.d; d.rectangle([0, 0, m.W, 4 * T - 1], fill='#0c1230')
    for _ in range(170):
        x, y = m.rnd.randrange(m.W), m.rnd.randrange(4 * T - 6); d.point((x, y), fill=m.rnd.choice(['#ffffff', '#fff6a0', '#bfe6ff', '#8a9ac0']))
    for (x, y) in [(40, 14), (120, 30), (300, 12), (380, 36), (444, 18), (200, 44)]: d.line([x - 1, y, x + 1, y], fill='#ffffff'); d.line([x, y - 1, x, y + 1], fill='#ffffff')
    d.ellipse([398, 8, 426, 36], fill='#fff6c8', outline='#c8b870'); d.ellipse([404, 14, 410, 20], fill='#e8d8a0'); d.ellipse([414, 22, 420, 27], fill='#e8d8a0')
    d.polygon([(0, 64), (0, 44), (50, 30), (110, 50), (170, 34), (240, 52), (320, 38), (400, 54), (480, 40), (480, 64)], fill='#1c2c4a')
    d.rectangle([0, 60, m.W, 66], fill='#234a44'); m.block(0, 0, 29, 3)
    m.path([(14, 14, 15, 23), (11, 12, 18, 15), (4, 13, 10, 14), (19, 13, 25, 14), (14, 10, 15, 12), (5, 11, 6, 13), (24, 11, 25, 13)], col=('#9aa8c0', '#6a7890', '#b4c0d4'))
    m.house(12, 5, 5, 4, 2, wall='#e8ecf6', roof='#8a9ac8', style='dome', sign='star'); m.keep(13, 9, 16, 9)
    m.ent('boss', 14, 9, w=2); gate(m, [(14, 11), (15, 11)])
    m.water([('e', 5.5, 9.3, 2.3, 1.5)], col=('#1c3a7a', '#6a9ad8', '#fff6c8'))
    obs(m, 'e1o1', 11, 11, 'オリオン座の 石', '冬の 星座。赤い ベテルギウスと 青白い リゲルが ある。冬の 大三角は ベテルギウス・シリウス・プロキオン。', p_cstone([(4, 2), (10, 3), (6, 6), (7, 6), (8, 6), (4, 10), (10, 11)]))
    obs(m, 'e1o2', 18, 11, '夏の 大三角の 石', '夏の 大三角は、こと座の ベガ・わし座の アルタイル・はくちょう座の デネブ。', p_cstone([(4, 2), (11, 5), (6, 11), (4, 2)]))
    obs(m, 'e1o3', 12, 16, '北極星の 石', '北の 空の 星は、北極星を 中心に 反時計回りに、1時間に 15度 回る。', p_cstone([(7, 2), (7, 5), (5, 7), (4, 10), (7, 12), (10, 10), (9, 7)]))
    obs(m, 'e1o4', 6, 11, '月を うつす 池', '月は 太陽の 光を はね返して 光る。新月→三日月→上弦の月→満月→下弦の月と、約29.5日で くり返す。')
    obs(m, 'e1o5', 25, 10, '日時計', '太陽は 東から 出て 南の 空を 通り、西に しずむ。かげは 太陽の 反対がわに でき、正午ごろ いちばん 短い。', p_dial)
    m.prop(20, 8, 1, 1, p_telescope)
    m.ent('chest', 3, 17, id='e1c1', item='c1'); m.ent('chest', 26, 19, id='e1c2', gold=150)
    m.ent('npc', 18, 8, id='e1n', spr='res1', name='天文台の 研究員')
    mons(m, [(12, 18), (17, 19), (7, 14), (22, 14), (13, 13), (16, 10)])
    PC = ('#1c5a4a', '#2f7a64', '#2f7a64', '#0c2a24'); TC = ('#1f6a4a', '#2f8a5c', '#4aa874', '#0c3024')
    for (x, y) in [(3, 7), (8, 6), (22, 6), (27, 8), (9, 18), (20, 18), (4, 20), (24, 20), (10, 21), (19, 21), (27, 15), (2, 14), (21, 10), (9, 9), (26, 5), (3, 5)]: m.tree(x, y, 'p', PC)
    m.border(2, pine=.9, pcol=PC, col=TC, gaps=((14, 23), (15, 23)))
    m.fill_free(.07, lambda x, y: m.flower(x, y, cols=('#bfe6ff', '#fff6a0'), n=1)); m.fill_free(.1, lambda x, y: m.tuft(x, y, '#1f4a40'))
    exits(m, [(14, 23), (15, 23)])
    m.spawn = {'def': [14, 21]}
    return m

def e2():
    m = Map('e2', 'あらしの海', 30, 24, pal=('#5a9a6e', '#4a865c', '#74b486'), seed=61); m.fx = 'rain'
    sand = m.rmask([(19, 9, 22, 23), (19, 2, 27, 8)], 0); m.mask_paint(m.soften(sand), '#e8d8a0', '#c8b478', '#d8c890')
    sea = m.water([('r', 23, 9, 29, 23), ('r', 28, 0, 29, 8), ('r', 20, 0, 29, 1)], col=('#3a6a9a', '#a8d0ea', '#5a8ab8'))
    for _ in range(60):
        x, y = m.rnd.randrange(23 * T, m.W - 6), m.rnd.randrange(9 * T, m.H - 3); m.d.line([x, y, x + 2, y - 1], fill='#a8d0ea'); m.d.line([x + 3, y - 1, x + 5, y], fill='#a8d0ea')
    m.path([(8, 16, 9, 23), (8, 15, 19, 16), (18, 7, 19, 16), (5, 7, 19, 8), (19, 7, 25, 8)], col=('#d8c890', '#a8945a', '#c4b47c'))
    m.keep(19, 2, 27, 8); m.keep(19, 9, 22, 23)
    m.bridge(23, 12, 26, 12, vert=False); m.prop(27, 11, 2, 2, p_boat)
    m.prop(25, 2, 2, 4, p_lighthouse)
    m.ent('boss', 23, 5, w=2); gate(m, [(21, 7), (21, 8)])
    obs(m, 'e2o1', 6, 5, '百葉箱', '気温は、風通しの よい 日かげで、地面から 1.2〜1.5mの 高さで はかる。百葉箱の とびらは 北向き。', p_box)
    obs(m, 'e2o2', 11, 5, '風向計と 風速計', '風向は、風が ふいてくる 方位で 表す。北から ふく 風は「北風」。', p_vane)
    obs(m, 'e2o3', 15, 5, '雲の かんさつ板', '空 全体を 10として、雲の 量が 0〜8は 晴れ（0〜1は 快晴）、9〜10は くもり。', p_cloudboard)
    obs(m, 'e2o4', 20, 16, 'こわれた 船', '台風は 日本の 南の 海で 生まれ、うずは 反時計回り。進む 向きの 右がわは 風が 特に 強い。', p_wreck, w=2)
    obs(m, 'e2o5', 27, 12, 'つながれた ボート', '晴れた 昼は 陸が 先に あたたまり、海から 陸へ「海風」が ふく。夜は 陸から 海へ「陸風」が ふく。')
    obs(m, 'e2o6', 5, 14, '天気図の かんばん', '日本の 天気は、偏西風（へんせいふう）の えいきょうで 西から 東へ 変わっていく。', p_chart)
    m.ent('chest', 3, 19, id='e2c1', item='c5'); m.ent('chest', 16, 20, id='e2c2', gold=150)
    m.ent('npc', 21, 13, id='e2n', spr='sailor', name='灯台の 船乗り')
    mons(m, [(12, 16), (18, 12), (14, 8), (8, 19), (5, 10), (21, 19)])
    for (x, y) in [(3, 11), (12, 11), (14, 12), (4, 16), (13, 20), (11, 19), (3, 22), (15, 13), (2, 5), (17, 3)]: m.rock(x, y, big=(x % 2 == 0))
    for (x, y) in [(20, 10), (22, 20), (21, 22), (20, 4), (26, 7)]: m.rock(x, y, col=('#8a8e9a', '#5c6070', '#b4b8c4'))
    cells = [(x, y) for y in range(m.r) for x in range(m.c) if (x < 2 or y < 2 or y >= m.r - 1) and x < 19 and (x, y) not in ((8, 23), (9, 23))]
    for (x, y) in cells:
        if not m.res[y, x]: m.solid[y, x] = True
    m.forest(cells, 1, .6, pcol=('#245a44', '#3a8060', '#3a8060', '#123024'), col=('#2a7a44', '#3f9a58', '#5fba74', '#143a24'))
    m.fill_free(.1, lambda x, y: m.tuft(x, y, '#3a7a50')); m.fill_free(.05, m.pebble)
    for (x, y) in [(10, 13), (6, 18), (15, 18), (12, 4), (4, 11), (16, 10)]: m.d.ellipse([x * T + 2, y * T + 5, x * T + 13, y * T + 11], fill='#4a8ab0', outline='#7ab4d4')
    exits(m, [(8, 23), (9, 23)])
    m.spawn = {'def': [8, 21]}
    return m

def e3():
    m = Map('e3', '大地のだんがい', 30, 24, pal=('#a08060', '#8a6c50', '#b89874'), seed=71); m.fx = 'ember'
    m.path([(14, 18, 15, 23), (8, 17, 22, 18), (21, 6, 22, 18), (8, 10, 9, 18), (8, 3, 9, 10), (4, 3, 12, 6)], col=('#c8ac84', '#94765a', '#b49a74'))
    m.water([('v', 10, 23, 4.2, 4, 12, 7)], col=('#4aa3e6', '#bfe6ff', '#7cc4f2'))
    m.water([('h', 14, 29, 5.5, 3, 11, 7)], col=('#ff7a1a', '#ffe24a', '#ffb03a'))
    m.bridge(21, 5, 22, 5)
    m.prop(19, 0, 6, 4, p_volcano); m.keep(20, 4, 23, 4); m.ent('boss', 21, 4, w=2); gate(m, [(21, 7), (22, 7)])
    def cliff(x0, x1, y):
        d = m.d
        d.rectangle([x0 * T, y * T, (x1 + 1) * T - 1, y * T + T - 1], fill='#b89874', outline=OUT); d.line([x0 * T + 1, y * T + 2, (x1 + 1) * T - 2, y * T + 2], fill='#d4b890')
        for i, c in enumerate(['#8a6a4a', '#c8a878', '#6a5a4a', '#a88a68']): d.rectangle([x0 * T, (y + 1) * T + i * 4, (x1 + 1) * T - 1, (y + 1) * T + i * 4 + 3], fill=c)
        d.rectangle([x0 * T, (y + 1) * T, (x1 + 1) * T - 1, (y + 2) * T - 1], outline=OUT)
        for x in range(x0 * T + 6, (x1 + 1) * T - 4, 11): d.point((x, (y + 1) * T + 5), fill='#f4ecd8'); d.point((x + 4, (y + 1) * T + 13), fill='#5a4a3a')
        m.block(x0, y, x1, y + 1)
    cliff(6, 7, 8); cliff(10, 13, 8); cliff(16, 20, 12); cliff(23, 27, 12); cliff(10, 12, 13)
    obs(m, 'e3o1', 11, 9, 'しまもようの がけ', '地層は ふつう 下ほど 古い。つぶの 大きさで、れき（2mm以上）・砂・どろに 分ける。')
    obs(m, 'e3o2', 5, 3, '化石の 岩', 'アンモナイトや きょうりゅうは 中生代の 化石。サンゴの 化石は、あたたかくて 浅い 海だった しるし。', p_fossil)
    obs(m, 'e3o3', 6, 14, '川原の 石', '流れる 水の はたらきは、けずる「しん食」・運ぶ「運ぱん」・積もらせる「たい積」。下流の 石ほど 小さく 丸い。', p_pebbles)
    obs(m, 'e3o4', 6, 20, '川の 曲がり角', '曲がった 川の 外がわは 流れが 速く、がけに なる。内がわは 流れが おそく、川原が できる。', p_chart)
    obs(m, 'e3o5', 24, 9, '火山の 岩', 'マグマが 冷えて できた 岩を 火成岩という。地表近くで 急に 冷えると 火山岩（安山岩など）、地下で ゆっくりだと 深成岩（花こう岩など）。', p_lavarock)
    obs(m, 'e3o6', 17, 16, '地面の ひびわれ', 'ゆれの 大きさは「震度」、地しんの 規模は「マグニチュード」で 表す。', p_crack)
    m.ent('chest', 12, 3, id='e3c1', item='c6'); m.ent('chest', 26, 20, id='e3c2', gold=180)
    m.ent('npc', 16, 19, id='e3n', spr='res2', name='地質の 研究員')
    mons(m, [(12, 17), (18, 17), (9, 13), (21, 10), (7, 5), (25, 17)])
    for (x, y) in [(13, 15), (25, 15), (27, 18), (18, 21), (11, 21), (24, 21), (26, 9), (14, 10), (17, 9), (3, 8), (12, 11), (19, 15), (16, 4), (14, 3)]: m.rock(x, y, col=('#8a7464', '#5c4a40', '#b09a88'), big=(x + y) % 2 == 0)
    for (x, y) in [(13, 20), (24, 16), (19, 9), (11, 15)]: m.prop(x, y, 1, 1, p_steam)
    cells = [(x, y) for y in range(m.r) for x in range(m.c) if (x < 2 or x >= m.c - 2 or y < 1 or y >= m.r - 2) and (x, y) not in ((14, 23), (15, 23))]
    for (x, y) in cells:
        if not m.res[y, x]: m.rock(x, y, col=('#7a6456', '#4c3c34', '#9a8676'), big=True)
    m.fill_free(.12, lambda x, y: m.pebble(x, y, ('#8a7464', '#5c4a40'))); m.fill_free(.04, lambda x, y: m.tuft(x, y, '#6a7a3a'))
    exits(m, [(14, 23), (15, 23)])
    m.spawn = {'def': [14, 21]}
    return m

def interior(id, name, pal, floorcol=None, tile=None, seed=1):
    m = Map(id, name, 28, 22, pal=pal[0], seed=seed, solid=True)
    m.floor([(4, 5, 23, 19), (13, 19, 14, 21), (11, 1, 16, 3), (13, 4, 14, 4)], col=floorcol, tile=tile)
    m.walls(pal[0], pal[1], pal[2]); m.res[:] = m.solid
    m.ent('boss', 13, 2, w=2); gate(m, [(13, 4), (14, 4)]); exits(m, [(13, 21), (14, 21)]); m.spawn = {'def': [13, 20]}
    return m

def c1():
    m = interior('c1', '水よう液の実験室', (('#3a4a6a', '#4a5a7c', '#5a6a8c'), ('#56688c', '#6a7ca0', '#2a3650'), '#9ab0d0'), tile=('#e4eaf2', '#d0dae6', '#b8c4d4'), seed=81); m.fx = 'bubble'
    for x in list(range(4, 11)) + list(range(17, 24)): m.prop(x, 4, 1, 1, p_shelf)
    m.prop(5, 8, 3, 1, p_bench([('paper', ''), ('beaker', '#e0452c'), ('beaker', '#3f7fd0')])); obs(m, 'c1o3', 6, 8, 'リトマス紙', '酸性の 水よう液は 青色リトマス紙を 赤に、アルカリ性は 赤色リトマス紙を 青に 変える。中性は どちらも 変わらない。')
    m.prop(20, 8, 3, 1, p_bench([('dish', ''), ('beaker', '#bfe6ff'), ('flask', '#bfe6ff')])); obs(m, 'c1o1', 21, 8, '食塩水の 蒸発皿', '水よう液は すき通っていて、こさは どこも 同じ。食塩水を 蒸発させると、食塩の つぶ（結しょう）が 残る。')
    m.prop(20, 12, 3, 1, p_bench([('beaker', '#ffffff'), ('flask', '#dff2ff'), ('beaker', '#ffe8c0')])); obs(m, 'c1o2', 21, 12, 'ミョウバンの ビーカー', 'ミョウバンや ホウ酸は、水の 温度を 上げると とける量が 大きく ふえる。食塩は あまり 変わらない。')
    m.prop(5, 16, 3, 1, p_bench([('metal', ''), ('tube', '#d8f0c0'), ('metal', '')])); obs(m, 'c1o6', 6, 16, '金属を 入れた 試験管', '塩酸に アルミニウムや 鉄を 入れると 水素が 出る。水酸化ナトリウム水よう液に とけるのは アルミニウム。')
    m.prop(5, 12, 3, 1, p_bench([('tube', '#ffe24a'), ('tube', '#5fd35a'), ('tube', '#3f7fd0')])); obs(m, 'c1o4', 6, 12, 'BTB液の 試験管', 'BTB液は、酸性で 黄色、中性で 緑色、アルカリ性で 青色に なる。')
    m.prop(9, 9, 2, 2, p_vat('#e86a7a')); m.prop(17, 9, 2, 2, p_vat('#5a8ae8')); m.prop(13, 13, 2, 2, p_vat('#8ad878')); obs(m, 'c1o5', 13, 14, 'まぜあわせの おけ', '塩酸と 水酸化ナトリウム水よう液を まぜると、たがいの 性質を 打ち消し合う（中和）。このとき 食塩と 水が できる。')
    m.prop(20, 16, 3, 1, p_bench([('flask', '#b06aff'), ('beaker', '#ffb0e0'), ('tube', '#ff8a4a')]))
    m.ent('chest', 4, 6, id='c1c1', item='c1'); m.ent('chest', 23, 18, id='c1c2', gold=180)
    m.ent('npc', 16, 18, id='c1n', spr='res2', name='実験室の 助手')
    mons(m, [(12, 7), (13, 11), (9, 18), (18, 18), (11, 16), (15, 6)])
    return m

def c2():
    m = interior('c2', 'ほのおの間', (('#3a1a1a', '#4a2424', '#5a2c2c'), ('#6a2a24', '#8a3a30', '#2a1010'), '#c86a4a'), floorcol=('#7a3a34', '#6a302a', '#8c4840'), seed=82); m.fx = 'ember'
    m.d.rectangle([13 * T, 4 * T, 15 * T - 1, 22 * T - 1], fill='#c8351f'); m.d.rectangle([6 * T, 11 * T, 22 * T - 1, 13 * T - 1], fill='#c8351f')
    for (a, b, c, e) in [(13 * T, 4 * T, 15 * T - 1, 22 * T - 1), (6 * T, 11 * T, 22 * T - 1, 13 * T - 1)]: m.d.rectangle([a + 1, b + 1, c - 1, e - 1], outline='#ffd21a')
    m.d.rectangle([13 * T + 2, 11 * T + 2, 15 * T - 3, 13 * T - 3], fill='#c8351f')
    for (x, y) in [(7, 7), (20, 7), (7, 16), (20, 16)]: m.prop(x, y, 1, 1, p_pillar(('#d8b8a0', '#8a5a4a')))
    for (x, y) in [(5, 5), (22, 5), (5, 18), (22, 18), (11, 3), (16, 3)]: m.prop(x, y, 1, 1, p_brazier)
    for x in (5, 7, 9, 18, 20, 22): m.prop(x, 4, 1, 1, p_banner)
    for (x, y) in [(4, 19), (23, 19), (9, 5), (18, 5)]: m.prop(x, y, 1, 1, p_urn)
    for _ in range(26):
        x, y = m.rnd.randrange(4 * T, 24 * T), m.rnd.randrange(5 * T, 20 * T)
        if not (13 * T - 2 < x < 15 * T + 2) and not (11 * T - 2 < y < 13 * T + 2): m.d.line([(x, y), (x + 3, y + 2), (x + 2, y + 5), (x + 6, y + 6)], fill='#4a1a14'); m.d.point((x + 3, y + 2), fill='#ff7a1a')
    m.prop(10, 6, 1, 2, p_candle); obs(m, 'c2o1', 10, 7, '大きな ろうそく', 'ろうそくの ほのおは、外えんが いちばん 温度が 高く、内えんが いちばん 明るい。えん心は 温度が 低い。')
    obs(m, 'c2o2', 17, 7, 'ふたをした びん', '空気は ちっ素が 約78％、酸素が 約21％。ものが 燃えると 酸素が へり、二酸化炭素が ふえる。', p_jar)
    obs(m, 'c2o3', 6, 14, '酸素の ボンベ', '酸素には ものを 燃やす はたらきが ある。二酸化マンガンに うすい 過酸化水素水（オキシドール）を 加えると 発生する。', p_cyl('#4a8fe0', 'O'))
    obs(m, 'c2o4', 21, 14, '石灰水の ビーカー', '二酸化炭素は、石灰石に うすい 塩酸を 加えると 発生する。石灰水を 白く にごらせ、空気より 重い。', p_beakerbig('#f4f4fa'))
    obs(m, 'c2o5', 9, 17, '水素の ふうせん', '水素は いちばん 軽い 気体。火を 近づけると ポンと 音を 立てて 燃え、水が できる。', p_balloon)
    obs(m, 'c2o6', 18, 17, 'スチールウール', '鉄（スチールウール）を 燃やすと、酸素と 結びついて 重くなる。二酸化炭素は 出ない。', p_wool)
    m.ent('chest', 4, 10, id='c2c1', item='c2'); m.ent('chest', 23, 14, id='c2c2', gold=180)
    m.ent('npc', 16, 18, id='c2n', spr='guard', name='ほのおの 番人')
    mons(m, [(11, 13), (16, 14), (13, 8), (8, 10), (19, 10), (12, 16)])
    return m

def c3():
    m = interior('c3', '器具の塔', (('#2a3444', '#364254', '#445064'), ('#4a5a70', '#5e6e86', '#1c2430'), '#8aa0b8'), tile=('#aab4c4', '#98a4b6', '#7a8698'), seed=83); m.fx = 'spark'
    for (x, y) in [(5, 4), (9, 4), (18, 4), (22, 4)]: m.prop(x, y, 1, 1, p_gear)
    for x in (6, 7, 8, 19, 20, 21): m.prop(x, 4, 1, 1, p_pipe)
    for (x, y) in [(4, 5), (23, 19), (4, 12), (23, 10), (22, 19)]: m.prop(x, y, 1, 1, p_crate)
    m.prop(16, 5, 2, 1, p_console)
    for (a, b, c, e) in [(6, 6, 8, 7), (20, 6, 21, 8), (6, 13, 7, 15), (20, 13, 21, 14)]: hazard(m, a, b, c, e)
    m.prop(6, 6, 3, 2, p_balance); obs(m, 'c3o2', 7, 7, '上皿てんびん', 'ものの 重さを はかるときは、はかるものを 先に のせ、分銅は 重いものから のせていく。')
    m.prop(20, 6, 2, 3, p_mcyl); obs(m, 'c3o1', 20, 8, 'メスシリンダー', '水平な 台に 置き、目を 液面と 同じ 高さにして、へこんだ 下の 面を 読む。')
    m.prop(6, 13, 2, 3, p_burner); obs(m, 'c3o3', 6, 15, 'ガスバーナー', '火を つける 順は、元せん→ガス調節ねじ→空気調節ねじ。青い ほのおに する。消すときは 逆の 順。')
    m.prop(20, 13, 2, 2, p_ice); obs(m, 'c3o4', 20, 14, '氷と 温度計', '水は 0℃で こおり、100℃で ふっとうする。氷に なると、体積が 約1.1倍に ふえる。')
    m.prop(11, 9, 2, 1, p_ball); obs(m, 'c3o5', 11, 9, '金属の 玉と 輪', '金属は あたためると 体積が ふえる（ぼうちょう）。変化の 大きさは、空気 ＞ 水 ＞ 金属 の 順。')
    obs(m, 'c3o6', 16, 16, 'あたためた ビーカー', '金属は 熱した ところから 順に あたたまる（伝導）。水や 空気は 動きながら あたたまる（対流）。', p_hotbeaker)
    m.ent('chest', 4, 19, id='c3c1', item='c6'); m.ent('chest', 23, 5, id='c3c2', gold=200)
    m.ent('npc', 11, 18, id='c3n', spr='res1', name='塔の 管理人')
    mons(m, [(12, 12), (15, 8), (9, 17), (18, 11), (16, 13), (17, 18)])
    return m

def maou():
    m = Map('maou', 'うちゅうの はて', 20, 16, pal=('#0a0820', '#141034', '#1c1848'), seed=91, solid=True); m.fx = 'stars'; m.bgm = 'maou'
    for _ in range(260):
        x, y = m.rnd.randrange(m.W), m.rnd.randrange(m.H); m.d.point((x, y), fill=m.rnd.choice(['#ffffff', '#fff6a0', '#bfe6ff', '#8a6ad0', '#5a4a9a']))
    for (x, y, r, c) in [(40, 60, 26, '#3a1a5a'), (260, 180, 34, '#1a2a5a'), (270, 50, 18, '#4a1a4a')]: m.d.ellipse([x - r, y - r, x + r, y + r], fill=hexc(c, 120))
    fl = [(9, 4, 10, 15), (6, 3, 13, 7)]
    for (x0, y0, x1, y1) in fl:
        m.solid[y0:y1 + 1, x0:x1 + 1] = False
        m.d.rectangle([x0 * T, y0 * T, (x1 + 1) * T - 1, (y1 + 1) * T - 1], fill='#2a2058')
    for (x0, y0, x1, y1) in fl:
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): m.d.rectangle([x * T, y * T, x * T + T - 1, y * T + T - 1], outline='#5a4ab0'); m.d.point((x * T + 8, y * T + 8), fill='#b06aff')
    m.res[:] = m.solid
    m.prop(8, 1, 4, 2, p_throne); m.ent('boss', 9, 3, w=2)
    exits(m, [(9, 15), (10, 15)]); m.spawn = {'def': [9, 13]}
    return m

if __name__ == '__main__':
    out = {}
    for fn in (town, b1, b2, b3, e1, e2, e3, c1, c2, c3, maou):
        m = fn(); out[m.id] = m.finish(OUTD); print(m.id, m.c, m.r, len(m.ents), os.path.getsize(OUTD + 'wm_' + m.id + '.png'))
    import world2      # ver 5.0：フィールド・新しい町・家の中・たからの島
    world2.build(out, OUTD); MEMO.update(world2.MEMO)
    json.dump({'maps': out, 'memo': MEMO}, open(OUTD + 'world.json', 'w'), ensure_ascii=False)
    print('memo', len(MEMO))
