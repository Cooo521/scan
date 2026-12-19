# 理科クエスト：歩くキャラクターの絵（16x22、下・上・左 × 立ち・歩き2コマ）
from PIL import Image
import os, json
OUTD = 'out/'; os.makedirs(OUTD, exist_ok=True)
def hexc(h, a=255):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)

DOWN = """
................
.....OOOOOO.....
...OOHHHHHHOO...
..OHHHHHHHHHHO..
.OHHHHHHHHHHHHO.
.OHHHHHHHHHHHHO.
.OHHSHHSSHHSHHO.
.OHSSSSSSSSSSHO.
OOHSSESSSSESSHOO
OHOSSESSSSESSOHO
OHOSsSSSSSSsSOHO
OHHOSSSSSSSSOHHO
.OHOOSSSSSSOOHO.
..OOCCOOOOCCOO..
..OCCCCTTCCCCO..
.OSCCCCCCCCCCSO.
.OSCCCCCCCCCCSO.
..OCCCCCCCCCCO..
..OcCCCCCCCCcO..
...OPPPOOPPPO...
...OPPO..OPPO...
...OBBO..OBBO...
"""
UP = """
................
.....OOOOOO.....
...OOHHHHHHOO...
..OHHHHHHHHHHO..
.OHHHHHHHHHHHHO.
.OHHHHHHHHHHHHO.
.OHHHHHhhHHHHHO.
.OHHHHHhhHHHHHO.
OOHHHHHHHHHHHHOO
OHOHHHHHHHHHHOHO
OHOHHHHHHHHHHOHO
OHHOHHHHHHHHOHHO
.OHOOHHHHHHOOHO.
..OOCCOOOOCCOO..
..OCCCCCCCCCCO..
.OSCCCCCCCCCCSO.
.OSCCCCCCCCCCSO.
..OCCCCCCCCCCO..
..OcCCCCCCCCcO..
...OPPPOOPPPO...
...OPPO..OPPO...
...OBBO..OBBO...
"""
LEFT = """
................
.....OOOOOO.....
...OOHHHHHHOO...
..OHHHHHHHHHHO..
.OHHHHHHHHHHHHO.
.OHHHHHHHHHHHHO.
.OSSHHHHHHHHHHO.
.OSSSSHHHHHHHHO.
.OSESSSHHHHHHHOO
.OSESSSHHHHHHOHO
.OSSsSSHHHHHHOHO
..OSSSSSHHHHOHHO
...OOSSSOOOOOHO.
....OOCCCCOO.O..
....OCCCCCCO....
....OCCSSCCO....
....OCCSSCCO....
....OCCCCCCO....
....OcCCCCcO....
.....OPPPPO.....
.....OPPPPO.....
.....OBBBBO.....
"""
LEG = {  # 歩きの 足（下3行を さしかえ）
    'f1': ["...OPPPOOPPPO...", "...OBBO..OPPO...", "....OO...OBBO..."],
    'f2': ["...OPPPOOPPPO...", "...OPPO..OBBO...", "...OBBO...OO...."],
    's1': ["....OPPOOPPO....", "...OPPO..OPPO...", "...OBBO..OBBO..."],
    's2': [".....OPPPPO.....", "......OPPO......", "......OBBO......"],
}
def grid(t):
    g = [list(r) for r in t.strip('\n').split('\n')]
    assert all(len(r) == 16 for r in g) and len(g) == 22, [len(r) for r in g]
    return g

def variant(g, view, style, coat):
    g = [r[:] for r in g]
    if style == 'short':            # ふたつ結びを 取る
        for y in range(8, 13):
            for x in ((0, 1, 14, 15) if view != 'L' else (13, 14, 15)):
                if g[y][x] in 'HhOR': g[y][x] = '.'
        if view != 'L':
            for y in range(8, 13):
                for x in (2, 13):
                    if g[y][x] == '.': pass
    if coat:                        # 長い 上着
        for y in (19,):
            for x in range(16):
                if g[y][x] == 'P': g[y][x] = 'C'
                elif g[y][x] == 'O' and 0 < x < 15 and g[y][x - 1] in 'PC' and g[y][x + 1] in 'PC': g[y][x] = 'c'
    return g

def clean(g):
    H, W = len(g), len(g[0])
    def col(x, y): return 0 <= x < W and 0 <= y < H and g[y][x] not in '.O'
    for y in range(H):              # うかんだ ふちを 消す
        for x in range(W):
            if g[y][x] == 'O' and not any(col(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)): g[y][x] = '.'
    add = []
    for y in range(H):              # 外がわに ふちを つける
        for x in range(W):
            if g[y][x] == '.' and any(col(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): add.append((x, y))
    for x, y in add: g[y][x] = 'O'
    return g

def frames(style='tails', coat=False, extra=None):
    out = []
    for view, base, legs in (('D', DOWN, ('f1', 'f2')), ('U', UP, ('f1', 'f2')), ('L', LEFT, ('s1', 's2'))):
        b = grid(base)
        for k in (None,) + legs:
            g = [r[:] for r in b]
            if k:
                for i, row in enumerate(LEG[k]): g[19 + i] = list(row)
                g = [['.'] * 16] + g[:-1] if False else g
            g = variant(g, view, style, coat)
            if extra: extra(g, view)
            out.append(clean(g))
    return out

def render(fr, pal, bob=True):
    im = Image.new('RGBA', (16 * len(fr), 22), (0, 0, 0, 0)); px = im.load()
    for i, g in enumerate(fr):
        dy = 1 if (bob and i % 3 == 0) else 0       # 立ちは 1px 下げ、歩きで はねる
        for y in range(22):
            for x in range(16):
                c = g[y][x]
                if c == '.': continue
                yy = y + dy
                if yy < 22: px[i * 16 + x, yy] = hexc(pal.get(c, '#ff00ff'))
    return im

SKIN = {'S': '#ffd9b0', 's': '#f4a890', 'E': '#33231a', 'O': '#2a2233', 'B': '#5a3a2a', 'R': '#ff6a8a', 'M': '#f4f4fa', 'G': '#8a94a6'}
def pal(hair, hairs, cl, cls, trim, pants, **kw):
    p = dict(SKIN); p.update({'H': hair, 'h': hairs, 'C': cl, 'c': cls, 'T': trim, 'P': pants}); p.update(kw); return p

# ---------- 主人公：ふく ごとの 体 ----------
HAIR = ('#8a5a34', '#6e4426')
CLOTH = {  # id: (色, かげ, かざり, ズボン, 長い上着)
    'a0': ('#f4f4fa', '#c8ccd8', '#3f7fd0', '#3f5fb0', False), 'a1': ('#f2d28a', '#c9a45a', '#ffffff', '#5a6a8a', False),
    'a2': ('#ffffff', '#cfd6e2', '#8a94a6', '#4a5a7a', True), 'a3': ('#eef2f8', '#b8c4d6', '#3f7fd0', '#3a4a6a', True),
    'a4': ('#b8a060', '#8a7440', '#7a4f2a', '#6a5a34', False), 'a5': ('#f6f8ff', '#c0c8dc', '#ff8a2a', '#dfe6f2', False),
    'a6': ('#ffdc4a', '#c9952a', '#7a5a10', '#3f5fb0', True), 'a7': ('#ee5a44', '#a83424', '#fff3e0', '#3a4a6a', False),
    'a8': ('#34467a', '#1c2748', '#4fd0e8', '#1c2748', False), 'a9': ('#c6ced9', '#7f8a9c', '#ff8a2a', '#8a94a6', False),
    'a10': ('#7a48b8', '#4a2a7a', '#ffd21a', '#3c2268', True)}
def hero_tie(g, view):
    if view == 'L':
        if g[9][13] in 'HO': g[9][13] = 'R'
    else:
        if g[9][1] == 'H': g[9][1] = 'R'
        if g[9][14] == 'H': g[9][14] = 'R'
sheets = {}
for k, (c, cs, t, p, coat) in CLOTH.items():
    sheets['ow_' + k] = render(frames('tails', coat, hero_tie), pal(HAIR[0], HAIR[1], c, cs, t, p))

# ---------- ぼうし（かさねる） ----------
def hat_frames(fn):
    out = []
    for view in 'DUL':
        for k in range(3):
            g = [['.'] * 16 for _ in range(22)]; fn(g, view); out.append(clean(g))
    return out
def fill(g, x0, y0, x1, y1, c):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if 0 <= x < 16 and 0 <= y < 22: g[y][x] = c
def h_ribbon(g, v):
    for (x, y) in [(5, 1), (6, 1), (9, 1), (10, 1), (4, 2), (5, 2), (6, 2), (9, 2), (10, 2), (11, 2), (5, 3), (6, 3), (9, 3), (10, 3)]: g[y][x] = 'C'
    g[2][7] = 'c'; g[2][8] = 'c'; g[1][5] = 'T'; g[1][10] = 'T'
def h_brim(g, v):
    fill(g, 4, 0, 11, 3, 'C'); fill(g, 5, 0, 10, 0, 'T'); fill(g, 4, 3, 11, 3, 'c'); fill(g, 1, 4, 14, 5, 'C'); fill(g, 1, 5, 14, 5, 'T')
def h_helmet(g, v):
    fill(g, 3, 1, 12, 5, 'C'); fill(g, 4, 0, 11, 0, 'C'); fill(g, 5, 1, 8, 1, 'T'); fill(g, 2, 5, 13, 5, 'c')
    if v == 'D': g[3][7] = 'c'; g[3][8] = 'c'; g[2][7] = 'c'; g[4][7] = 'c'; g[3][6] = 'c'; g[3][9] = 'c'
def h_goggle(g, v):
    fill(g, 2, 5, 13, 6, 'c')
    if v == 'D': fill(g, 3, 5, 6, 6, 'C'); fill(g, 9, 5, 12, 6, 'C'); g[5][4] = 'T'; g[5][10] = 'T'
    if v == 'L': fill(g, 2, 5, 5, 6, 'C'); g[5][3] = 'T'
def h_light(g, v):
    fill(g, 2, 5, 13, 5, 'c')
    if v == 'D': fill(g, 6, 3, 9, 5, 'C'); g[4][7] = 'T'; g[4][8] = 'T'
    if v == 'L': fill(g, 1, 3, 3, 5, 'C'); g[4][2] = 'T'
def h_space(g, v):
    for (x, y) in [(4, 0), (5, 0), (6, 0), (7, 0), (8, 0), (9, 0), (10, 0), (11, 0), (2, 1), (3, 1), (12, 1), (13, 1), (1, 2), (14, 2), (0, 4), (15, 4), (0, 5), (15, 5), (0, 6), (15, 6), (0, 7), (15, 7), (0, 3), (15, 3)]: g[y][x] = 'C'
    g[2][3] = 'T'; g[3][2] = 'T'; g[2][4] = 'T'
def h_board(g, v):
    fill(g, 1, 1, 14, 1, 'C'); fill(g, 3, 0, 12, 0, 'C'); fill(g, 4, 2, 11, 3, 'c'); fill(g, 13, 2, 13, 5, 'T'); g[0][7] = 'T'; g[0][8] = 'T'
HATS = {'h5': (h_ribbon, '#e8452c', '#a82a18', '#ff9a86'), 'h1': (h_brim, '#f0d060', '#c9a030', '#e0452c'), 'h6': (h_brim, '#dcc890', '#a8905a', '#7a4f2a'),
        'h4': (h_helmet, '#ffd21a', '#c9952a', '#fff6a0'), 'h2': (h_goggle, '#7ad0f0', '#6a7486', '#ffffff'), 'h3': (h_light, '#ffe24a', '#c8351f', '#ffffff'),
        'h7': (h_space, '#bfe6ff', '#8ab8e0', '#ffffff'), 'h8': (h_board, '#2e2e40', '#1c1c2a', '#ffd21a')}
for k, (fn, c, cs, t) in HATS.items():
    p = dict(SKIN); p.update({'C': c, 'c': cs, 'T': t}); sheets['ow_' + k] = render(hat_frames(fn), p)

# ---------- 町の人・研究員・物語の人 ----------
def mus(g, v):
    if v == 'D': g[11][6] = g[11][7] = g[11][8] = g[11][9] = 'M'; g[8][4] = 'G'; g[8][6] = 'G'; g[8][9] = 'G'; g[8][11] = 'G'
    if v == 'L': g[11][3] = g[11][4] = 'M'
def bald(g, v):
    mus(g, v)
    if v != 'U':
        for x in range(5, 11):
            if g[3][x] == 'H': g[3][x] = 'S'
        for x in range(4, 12):
            if g[4][x] == 'H': g[4][x] = 'S'
NPC = {  # 名前: (かみ型, 長い上着, 色…, かざり)
    'hakase': ('short', True, pal('#f2f2f8', '#c8ccd8', '#ffffff', '#cfd6e2', '#e0452c', '#5a6474'), bald),
    'mama': ('tails', False, pal('#a8683a', '#845028', '#f29ab0', '#c46a84', '#ffffff', '#7a5a8a'), None),
    'papa': ('short', False, pal('#4a3424', '#33231a', '#b8a060', '#8a7440', '#7a4f2a', '#5a4a30'), None),
    'kid': ('short', False, pal('#33231a', '#221810', '#4a9ae0', '#2f6ab0', '#ffffff', '#3a4a6a'), None),
    'girl': ('tails', False, pal('#e08a3a', '#b0682a', '#ffd84a', '#c9a030', '#ffffff', '#e06a8a'), None),
    'shop': ('short', False, pal('#5a3a24', '#40281a', '#5fb84a', '#3f8a34', '#ffffff', '#5a4a30'), None),
    'elder': ('tails', True, pal('#d8d8e0', '#a8a8b4', '#8a5ab0', '#5a3a80', '#ffd21a', '#4a3a60'), None),
    'res1': ('tails', True, pal('#2a2a3a', '#1a1a26', '#ffffff', '#cfd6e2', '#4fd0e8', '#3a4a6a'), None),
    'res2': ('short', True, pal('#8a5a34', '#6e4426', '#ffffff', '#cfd6e2', '#ff8a2a', '#3a4a6a'), None),
    'sailor': ('short', False, pal('#33231a', '#221810', '#f4f4fa', '#b8c4d6', '#3f7fd0', '#2a3a6a'), None),
    'guard': ('short', False, pal('#6a4a2a', '#4a3018', '#8a94a6', '#5a6474', '#ffd21a', '#4a5464'), None),
    'shiran': ('short', True, pal('#7a5ac0', '#5a3a9a', '#2e2e40', '#1c1c2a', '#b06aff', '#1c1c2a'), None),
}
for k, (style, coat, p, ex) in NPC.items(): sheets['ow_n_' + k] = render(frames(style, coat, ex), p)

for k, im in sheets.items(): im.save(OUTD + k + '.png')
# 見本
Z = 5; names = ['ow_a2', 'ow_a7', 'ow_a10'] + ['ow_n_' + k for k in NPC]
sh = Image.new('RGBA', (144 * Z, 22 * Z * len(names) // 2 + 22 * Z), (120, 180, 110, 255))
for i, n in enumerate(names):
    sh.alpha_composite(sheets[n].resize((144 * Z // 2 * 1, 22 * Z // 2 * 1), Image.NEAREST) if False else sheets[n].resize((144 * Z // 2, 22 * Z // 2), Image.NEAREST), ((i % 2) * 144 * Z // 2, (i // 2) * 22 * Z // 2))
hs = Image.new('RGBA', (16 * 3 * 8, 22 * 3), (0, 0, 0, 0))
for i, k in enumerate(HATS):
    for j, col in enumerate((0, 3, 6)):
        b = sheets['ow_a2'].crop((col * 16, 0, col * 16 + 16, 22)).copy(); b.alpha_composite(sheets['ow_' + k].crop((col * 16, 0, col * 16 + 16, 22)))
        hs.alpha_composite(b, (i * 48 + j * 16, 0) if False else (i * 48 + j * 16, 0))
hs = hs.resize((hs.width * 3, hs.height * 3), Image.NEAREST)
big = Image.new('RGBA', (max(sh.width, hs.width), sh.height + hs.height + 10), (120, 180, 110, 255)); big.alpha_composite(sh, (0, 0)); big.alpha_composite(hs, (0, sh.height + 5))
big.save('out/chars_preview.png'); print(len(sheets), big.size)
