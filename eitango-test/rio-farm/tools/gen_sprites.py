#!/usr/bin/env python3
"""リオのぼくじょう：オリジナルのドット絵を作って img/atlas.png と atlas.js に書き出す。
使い方: python3 tools/gen_sprites.py   （rio-farm フォルダで）
"""
import os, random, json, sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..')
T = 16

def hx(s, a=255):
    s = s.lstrip('#'); return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)

K = '#4a3222'   # りんかく（こげ茶）
PAL = {
    '.': (0, 0, 0, 0), 'k': hx(K), 'w': hx('#ffffff'), 'W': hx('#e9e2d2'), 'v': hx('#cfc6b3'),
    # ぼうし・かみ・はだ・ふく
    'y': hx('#f8dc7c'), 'Y': hx('#dcb450'), 'R': hx('#f27ea6'), 'h': hx('#9a6238'), 'H': hx('#7a4826'),
    's': hx('#ffdfc0'), 'S': hx('#f3bd96'), 'e': hx('#3a2a22'), 'c': hx('#f9a8a8'), 'm': hx('#d9667a'),
    'p': hx('#f58fb4'), 'P': hx('#d96a94'), 't': hx('#ffffff'), 'T': hx('#dfe7f1'), 'b': hx('#8a5630'), 'B': hx('#6a3e1e'),
    # どうぶつ
    'r': hx('#e8564e'), 'o': hx('#f7a531'), 'O': hx('#d98416'), 'd': hx('#eeb169'), 'D': hx('#c98842'), 'f': hx('#fff3dc'),
    'a': hx('#c3c7d2'), 'A': hx('#9a9fae'), 'n': hx('#ffb3c1'), 'l': hx('#ffe36e'), 'L': hx('#f2c53a'),
    # みどり・花
    'g': hx('#63b84a'), 'G': hx('#3f9140'), 'i': hx('#93da6c'), 'j': hx('#2f7636'),
    '1': hx('#ff8fb8'), '2': hx('#ffd84a'), '3': hx('#ffffff'), '4': hx('#7db7ff'), '5': hx('#c79bff'), '6': hx('#ffa860'),
    'q': hx('#e2558a'), 'u': hx('#e0a81c'), 'x': hx('#d6dcea'), 'z': hx('#4f86d9'), 'Z': hx('#8e62d6'), 'X': hx('#e07a2c'),
    # 赤・土
    'E': hx('#c73a3e'), 'M': hx('#a9763f'), 'N': hx('#8a5a2c'), 'Q': hx('#d9a868'),
    'V': hx('#f4f0ff'), 'U': hx('#f6c8dc'), 'C': hx('#7fc8f0'), 'F': hx('#b7906a'),
}

def grid(rows, w=None):
    w = w or len(rows[0])
    for i, r in enumerate(rows):
        assert len(r) == w, 'row %d has %d cols (want %d): %s' % (i, len(r), w, r)
    im = Image.new('RGBA', (w, len(rows)))
    px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            px[x, y] = PAL[ch]
    return im

def flip(im): return im.transpose(Image.FLIP_LEFT_RIGHT)

def outline(im, col=K):
    """不透明な部分のまわり（4方向）に りんかく線を足す"""
    w, h = im.size; src = im.load()
    out = im.copy(); o = out.load(); c = hx(col)
    for y in range(h):
        for x in range(w):
            if src[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] > 0:
                        o[x, y] = c; break
    return out

def canvas(w, h): return Image.new('RGBA', (w, h), (0, 0, 0, 0))

def speckle(im, cols, n, seed, box=None):
    rnd = random.Random(seed); px = im.load(); w, h = im.size
    x0, y0, x1, y1 = box or (0, 0, w, h)
    for _ in range(n):
        x, y = rnd.randrange(x0, x1), rnd.randrange(y0, y1)
        if px[x, y][3] > 0: px[x, y] = hx(rnd.choice(cols))

SPR = {}

# ------------------------------------------------------------ 地面
def grass(seed, tuft=0, flowers=0):
    im = Image.new('RGBA', (T, T), hx('#86cf5c'))
    speckle(im, ['#93d968', '#93d968', '#79c452'], 26, seed)
    px = im.load(); rnd = random.Random(seed * 7 + 1)
    for _ in range(tuft):
        x, y = rnd.randrange(2, 13), rnd.randrange(3, 14)
        px[x, y] = hx('#5fae45'); px[x + 1, y - 1] = hx('#5fae45'); px[x + 2, y] = hx('#5fae45'); px[x + 1, y] = hx('#a4e27c')
    for i in range(flowers):
        x, y = rnd.randrange(2, 13), rnd.randrange(2, 13)
        c = ['#ffffff', '#fff2a0', '#ffd0e2'][i % 3]
        px[x, y] = hx(c); px[x + 1, y] = hx('#ffe36e'); px[x, y + 1] = hx('#5fae45')
    return im
SPR['grass0'] = grass(1); SPR['grass1'] = grass(2, tuft=2); SPR['grass2'] = grass(3, tuft=1, flowers=2); SPR['grass3'] = grass(4, tuft=3)

def path(seed):
    im = Image.new('RGBA', (T, T), hx('#efdcab'))
    speckle(im, ['#e3cb92', '#f7eac6', '#e3cb92'], 30, seed)
    px = im.load(); rnd = random.Random(seed)
    for _ in range(2):
        x, y = rnd.randrange(1, 13), rnd.randrange(1, 14)
        px[x, y] = hx('#d2b577'); px[x + 1, y] = hx('#d2b577'); px[x, y + 1] = hx('#c2a264'); px[x + 1, y + 1] = hx('#c2a264')
    return im
SPR['path0'] = path(11); SPR['path1'] = path(12)

def water(seed, phase):
    im = Image.new('RGBA', (T, T), hx('#62bdec'))
    px = im.load(); rnd = random.Random(seed)
    for _ in range(5):
        x, y = rnd.randrange(0, 12), rnd.randrange(1, 15)
        x = (x + phase * 3) % 12
        for i in range(3): px[x + i, y] = hx('#a5e1fa')
        px[x + 3, y] = hx('#d8f4ff')
    for _ in range(4):
        x, y = rnd.randrange(0, 13), rnd.randrange(1, 15)
        for i in range(2): px[(x + i + phase * 2) % 16, y] = hx('#4ba9dc')
    return im
SPR['water0'] = water(21, 0); SPR['water1'] = water(21, 1)

def fringe(side, seed, col='#86cf5c', dark='#5fae45'):
    """となりが草のとき、道や池のふちに かぶせる 草のぎざぎざ"""
    im = canvas(T, T); px = im.load(); rnd = random.Random(seed)
    for i in range(T):
        d = rnd.choice([1, 2, 2, 3, 2, 1])
        for j in range(d):
            c = hx(dark) if j == d - 1 else hx(col)
            if side == 'n': px[i, j] = c
            if side == 's': px[i, T - 1 - j] = c
            if side == 'w': px[j, i] = c
            if side == 'e': px[T - 1 - j, i] = c
    return im
for s_ in 'nsew': SPR['fringe_' + s_] = fringe(s_, ord(s_))
def shore(side, seed):
    im = canvas(T, T); px = im.load(); rnd = random.Random(seed)
    for i in range(T):
        d = rnd.choice([2, 3, 3, 4, 3, 2])
        for j in range(d + 2):
            c = hx('#86cf5c') if j < d - 1 else hx('#5fae45') if j == d - 1 else hx('#e9dba6') if j == d else hx('#9bdcf7')
            if side == 'n': px[i, j] = c
            if side == 's': px[i, T - 1 - j] = c
            if side == 'w': px[j, i] = c
            if side == 'e': px[T - 1 - j, i] = c
    return im
for s_ in 'nsew': SPR['shore_' + s_] = shore(s_, ord(s_) + 9)

def soil(wet):
    base, dark, lite, edge = ('#9a6c3c', '#80562c', '#ae8150', '#6b4522') if wet else ('#cc9c60', '#b3834a', '#e0b67c', '#94683a')
    im = canvas(T, T); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, 15, 15), 3, fill=hx(edge))
    d.rounded_rectangle((1, 1, 14, 14), 2, fill=hx(base))
    px = im.load()
    for y in (3, 7, 11):
        for x in range(2, 14):
            px[x, y] = hx(dark); px[x, y + 1] = hx(lite)
    speckle(im, [dark, lite], 8, 5 + wet, box=(2, 2, 14, 14))
    return im
SPR['soil'] = soil(0); SPR['soil_wet'] = soil(1)

def locked_plot():
    im = canvas(T, T); d = ImageDraw.Draw(im)
    d.rounded_rectangle((1, 1, 14, 14), 3, outline=hx('#6fb94c'))
    px = im.load()
    for x, y in ((1, 5), (1, 10), (14, 5), (14, 10), (5, 1), (10, 1), (5, 14), (10, 14)): px[x, y] = (0, 0, 0, 0)
    g = grid(["..kkkk..", ".kQQQQk.", ".kQkkQk.", ".kQQQQk.", "..kkkk..", "...kk...", "...kk..."])
    im.alpha_composite(g, (4, 4))
    return im
SPR['plot_locked'] = locked_plot()

# ------------------------------------------------------------ 作物（土の上に重ねる）
SPR['crop_seed'] = grid([
    "................", "................", "................", "................", "....NN.....NN...", "...NQQN...NQQN..",
    "...NMMN...NMMN..", "....NN.....NN...", "................", ".......NN.......", "......NQQN......", "......NMMN......",
    ".......NN.......", "................", "................", "................"])
SPR['crop_sprout'] = grid([
    "................", "................", "................", "................", "................",
    "....kk....kk....", "...kiik..kiik...", "...kigGkkGgik...", "....kkgGGgkk....", "......kggk......",
    ".......kGk......", ".......kGk......", "......NNNNN.....", "................", "................", "................"])
# かぶ
SPR['turnip_mid'] = grid([
    "................", "................", "................", "...kk..kk..kk...", "..kigk.gik.gik..", "..kiggkgigkgik..",
    "...kgigggigGk...", "....kgGgGgGk....", ".....kgGGgk.....", "....kkUUUUkk....", "....kUwwwwUk....", ".....kkkkkk.....",
    "................", "................", "................", "................"])
SPR['turnip_ripe'] = grid([
    "...kk..kk..kk...", "..kigk.gik.gik..", "..kiggkgigkgik..", "...kgigggigGk...", "....kgGgGgGk....", ".....kgGGgk.....",
    "....kkUUUUkk....", "...kUUwwwwUUk...", "..kUwwwwwwwwUk..", "..kwwwwwwwwwWk..", "..kwwwwwwwwWWk..", "...kwwwwwwWWk...",
    "....kkwwWWkk....", "......kkkk......", "................", "................"])
# じゃがいも
SPR['potato_mid'] = grid([
    "................", "................", "................", "....kk....kk....", "...kiik..kigk...", "..kigggkkgggGk..",
    "..kgggGggGggGk..", "...kgGgiggGgk...", "..kiggGgGgggGk..", "..kgGggGggGgGk..", "...kkgGGGGgkk...", ".....kkGGkk.....",
    ".......kk.......", "................", "................", "................"])
SPR['potato_ripe'] = grid([
    "................", "....kk..3.kk....", "...kiik3l3igk...", "..kigggk3gggGk..", ".3kgggGggGggGk..", "3l3kgGgiggGgk3..",
    ".3kiggGgGgggG3l3", "..kgGggGggGgGk3.", "...kkgGGGGgkk...", "....kkkGGkkk....", "...kQQQkkQQQk...", "..kQQFQQkQQFQk..",
    "..kQQQQFkQFQQk..", "...kkQQk.kQQk...", ".....kk...kk....", "................"])
# キャベツ
SPR['cabbage_mid'] = grid([
    "................", "................", "................", "................", "....kkk..kkk....", "...kiigkkgiik...",
    "..kiiggiiggiik..", "..kiggiggiggik..", "...kggiiiiggk...", "..kgigiggigigk..", "..kggggiigggGk..", "...kgGgggggGk...",
    "....kkGGGGkk....", "......kkkk......", "................", "................"])
SPR['cabbage_ripe'] = grid([
    "................", "................", ".....kkkkkk.....", "...kkiiiiiikk...", "..kiiiggggiiik..", ".kiigggiigggiik.",
    ".kigggiiiigggik.", "kGiggiigiiggigGk", "kGiggigiigigiGGk", "kGgiggiiiggigGGk", "kGGgigggggigGGGk", ".kGGggiiiiggGGk.",
    ".kGGGggggggGGGk.", "..kkGGGGGGGGkk..", "....kkkkkkkk....", "................"])
# いちご
SPR['berry_mid'] = grid([
    "................", "................", "................", "....kk.3..kk....", "...kiik3k3igk...", "..kigggk3gggGk..",
    "..kgggGggGggGk..", ".3.kgGgiggGgk.3.", "3l3iggGgGgggG3l3", ".3kgGggGggGgGk3.", "...kkgGGGGgkk...", ".....kkGGkk.....",
    ".......kk.......", "................", "................", "................"])
SPR['berry_ripe'] = grid([
    "................", "................", "................", "....kk....kk....", "...kiik..kigk...", "..kigggkkgggGk..",
    "..kgggGggGggGk..", "..kkgGgiggGgkk..", ".krrkgGgGggkrrk.", ".krwrkgGggkrwrk.", ".krrrkkGGkkrrrk.", "..krk.krrk.krk..",
    "..... krwrk.....".replace(' ', '.'), "......krrrk.....", ".......krk......", "................"])

# ------------------------------------------------------------ アイコン（もちもの）
SPR['i_turnip'] = grid([
    "......k..k......", ".....kgk.gk.....", "....kigkkgik....", "....kgigggGk....", ".....kgGGgk.....", "....kkUUUUkk....",
    "...kUUwwwwUUk...", "..kUwwwwwwwwUk..", "..kwwwwwwwwwWk..", "..kwwwwwwwwWWk..", "..kwwwwwwwwWWk..", "...kwwwwwwWWk...",
    "....kwwwwWWk....", ".....kkwWkk.....", ".......kk.......", "................"])
SPR['i_potato'] = grid([
    "................", "................", "................", ".....kkkkkk.....", "...kkQQQQQQkk...", "..kQQQQQFQQQQk..",
    ".kQQFQQQQQQQQQk.", ".kQQQQQQQQQFQQk.", ".kQQQQQFQQQQQMk.", ".kQQQQQQQQQQMMk.", ".kQQFQQQQQQMMMk.", "..kQQQQQFQMMMk..",
    "...kkQQQMMMkk...", ".....kkkkkk.....", "................", "................"])
SPR['i_cabbage'] = grid([
    "................", ".....kkkkkk.....", "...kkiiiiiikk...", "..kiiiggggiiik..", ".kiigggiigggiik.", ".kigggiiiigggik.",
    "kGiggiigiiggigGk", "kGiggigiigigiGGk", "kGgiggiiiggigGGk", "kGGgigggggigGGGk", ".kGGggiiiiggGGk.", ".kGGGggggggGGGk.",
    "..kkGGGGGGGGkk..", "....kkkkkkkk....", "................", "................"])
SPR['i_berry'] = grid([
    "................", "......kk.kk.....", ".....kgikigk....", "....kkgGgGgkk...", "...krrkgGgkrrk..", "..krrrrkkkrrrrk.",
    "..krwrrrrrrlrrk.", "..krrrlrrrrrrEk.", "..krrrrrrlrrrEk.", "...krlrrrrrrEk..", "...krrrrwrrEEk..", "....krrrrrEEk...",
    ".....krrrEEk....", "......krEEk.....", ".......kkk......", "................"])
SPR['i_egg'] = grid([
    "................", "......kkkk......", ".....kwwwwk.....", "....kwwwwwwk....", "...kwwwwwwwWk...", "...kwwwwwwwWk...",
    "..kwwwwwwwwWWk..", "..kwwwwwwwwWWk..", "..kwwwwwwwwWWk..", "..kwwwwwwwWWWk..", "..kwwwwwwWWWvk..", "...kwwwWWWWvk...",
    "...kWWWWWWvvk...", "....kkWWvvkk....", "......kkkk......", "................"])
SPR['i_bigegg'] = grid([
    ".....kkkkkk.....", "....kffffffk....", "...kffwwffffk...", "..kffwwfffffdk..", "..kffwfffffddk..", ".kffffffffffddk.",
    ".kfffffffffdddk.", ".kfffffffffdddk.", ".kffffffffddddk.", ".kffffffffddddk.", ".kfffffffdddDDk.", "..kfffffddddDk..",
    "..kffddddddDDk..", "...kkdddDDDkk...", ".....kkkkkk.....", "................"])
SPR['i_coin'] = grid([
    "................", "................", ".....kkkkkk.....", "...kkllllllkk...", "..kllwlllllLLk..", "..klwllLLlllLk..",
    ".kllllLllLlllLk.", ".kllllLlllllLLk.", ".kllllLllLllLLk.", ".kllllLLLLllLLk.", "..klllllllllLk..", "..kLllllllLLLk..",
    "...kkLLLLLLkk...", ".....kkkkkk.....", "................", "................"])
SPR['coin_s'] = grid(["..kkkk..", ".kllllk.", "klwllLLk", "kllLllLk", "kllLllLk", "klllLLLk", ".kLLLLk.", "..kkkk.."])
SPR['i_heart'] = grid([
    "................", "................", "...kkk....kkk...", "..k111k..k111k..", ".k1w1111k11111k.", ".k1w1111111111k.",
    ".k111111111111k.", ".k11111111111qk.", "..k111111111qk..", "...k1111111qk...", "....k11111qk....", ".....k111qk.....",
    "......k1qk......", ".......kk.......", "................", "................"])
SPR['heart_s'] = grid([".kk..kk.", "k11kk11k", "k1w1111k", "k111111k", ".k1111k.", "..k11k..", "...kk...", "........"])
SPR['i_fert'] = grid([
    "................", "....kkkkkkkk....", "...kNNNNNNNNk...", "....kkkkkkkk....", "...kQQQQQQQQk...", "..kQQQQQQQQQQk..",
    "..kQQkgkkgkQQk..", "..kQQkgGGgkQMk..", "..kQQQkGGkQQMk..", "..kQQQQkkQQQMk..", "..kQQQQQQQQMMk..", "..kQQQQQQQMMMk..",
    "..kQQMMMMMMMMk..", "...kkkkkkkkkk...", "................", "................"])
def seedbag(mark, col):
    rows = [
        "................", "....kkkkkkkk....", "...kffffffffk...", "....kkRRRRkk....", "...kffffffffk...", "..kffffffffffk..",
        "..kff......ffk..", "..kff......fdk..", "..kff......fdk..", "..kff......fdk..", "..kff......ddk..", "..kffffffffddk..",
        "..kffdddddddDk..", "...kkkkkkkkkk...", "................", "................"]
    im = grid(rows)
    d = ImageDraw.Draw(im); d.rectangle((5, 6, 10, 10), fill=hx(col))
    m = grid(mark); im.alpha_composite(m, (5, 6))
    return im
SPR['seed_turnip'] = seedbag([".gGGg.", "kwwwwk", "kwwwwk", ".kwwk.", "..kk.."], '#fde4ee')
SPR['seed_potato'] = seedbag(["......", ".kQQk.", "kQQFQk", "kQFQQk", ".kkkk."], '#e9f5d8')
SPR['seed_cabbage'] = seedbag([".kiik.", "kiggik", "kgiigk", "kGggGk", ".kkkk."], '#fff2c2')
SPR['seed_berry'] = seedbag([".gGGg.", "krrrrk", "krwrrk", ".krrk.", "..kk.."], '#e6f0ff')
SPR['i_chick'] = grid([
    "................", "................", "......kkkk......", ".....kllllk.....", "....kllllllk....", "....klelleloo...",
    "....kllllllok...", "...kkllllllkk...", "..klllllllllLk..", "..kllLllllllLk..", "..kllLLlllllLk..", "..kllllllllLLk..",
    "...kllllllLLk...", "....kkokkokk....", ".....koo.koo....", "................"])

# ------------------------------------------------------------ 花（8×8）
SPR['fl_sprout'] = grid(["........", "........", "........", "..k..k..", ".kik.gk.", "..kgGk..", "...kG...", "...NN..."])
SPR['fl_bud'] = grid(["........", "...kk...", "..kUUk..", "..kU1k..", "...kk...", "..kgGk..", ".kg.G...", "...NG..."])
def bloom(a, b, c):
    rows = ["..kkkk..", ".kaaaak.", "kaackaak", "kaccccbk", "kabccabk", ".kbbbbk.", "..kGGk..", "...Gg..."]
    return grid([r.replace('a', a).replace('b', b).replace('c', c) for r in rows])
SPR['fl_0'] = bloom('1', 'q', '2'); SPR['fl_1'] = bloom('2', 'u', '6'); SPR['fl_2'] = bloom('3', 'x', '2')
SPR['fl_3'] = bloom('4', 'z', '3'); SPR['fl_4'] = bloom('5', 'Z', '2'); SPR['fl_5'] = bloom('6', 'X', '2')
def tulip(a, b):
    rows = ["........", ".ka.ak..", ".kaaabk.", ".kaaabk.", "..kabk..", "...Gk...", ".kgGgk..", "...G...."]
    return grid([r.replace('a', a).replace('b', b) for r in rows])
SPR['fl_6'] = tulip('r', 'E'); SPR['fl_7'] = tulip('1', 'q'); SPR['fl_8'] = tulip('2', 'u'); SPR['fl_9'] = tulip('5', 'Z')

# ------------------------------------------------------------ 雑草・ちょうちょ・きらきら
SPR['weed0'] = grid([
    "................", "................", "................", "................", "................", "....k......k....",
    "...kGk.kk.kGk...", "...kGkkGGkkGk...", "..kkGGkGGkGGkk..", ".kGkGGGGGGGGkGk.", ".kGGkGGjGGGkGGk.", "..kGGGjGGjGGGk..",
    "...kGGjGGjGGk...", "....kkjjjjkk....", "......kkkk......", "................"])
SPR['weed1'] = grid([
    "................", "................", "................", "................", "......kk........", ".....kGGk..k....",
    "..k..kGGk.kGk...", ".kGk.kGjk.kGk...", ".kGGkkGjkkGGk...", "..kGGkGjkGGk.k..", "..kGGGGjGGGkkGk.", "...kGGjjjGGGGGk.",
    "....kGGjjGGGGk..", ".....kkjjjkkk...", ".......kkk......", "................"])
SPR['bfly0'] = grid(["........", ".kk..kk.", "k55kk55k", "k5w5k5wk", ".k5kk5k.", ".kZkkZk.", "..k..k..", "........"])
SPR['bfly1'] = grid(["........", "........", "..k..k..", ".k5kk5k.", ".k5kk5k.", "..kkkk..", "........", "........"])
SPR['spark0'] = grid(["...w....", "...w....", ".w.l.w..", "wwlwlww.", ".w.l.w..", "...w....", "...w....", "........"])
SPR['spark1'] = grid(["........", "...w....", "..wlw...", ".wlwlw..", "..wlw...", "...w....", "........", "........"])
SPR['drop'] = grid(["...kk...", "..kCCk..", "..kCCk..", ".kCwCCk.", ".kCwCCk.", ".kCCCCk.", "..kkkk..", "........"])
SPR['zzz'] = grid(["kkkk....", "..k.....", ".k..kkk.", "kkkk..k.", ".....k..", "....kkk.", "........", "........"])
SPR['note'] = grid(["...kk...", "...kkk..", "...k.kk.", "...k..k.", ".kkk....", "kkkk....", "kkkk....", ".kk....."])

# ------------------------------------------------------------ リオ（16×20）
RIO_HEAD_F = [
    "....kkkkkkkk....", "...kyyyyyyyyk...", "..kyyyyyyyyyyk..", "..kRRRRRRRRRRk..", ".kyyyyyyyyyyyyk.", "kYYYYYYYYYYYYYYk",
    ".kkhhhhhhhhhhkk.", ".khhhssssssHhhk.", ".khssssssssssHk.", ".khssessssessHk.", "khhssessssessHHk", "khHscssmmsscsHHk",
    ".kkkssssssssSkk."]
RIO_BODY_F = [
    "...kkppttppkk...", "..kstpppppptsk..", "..kstppppppPsk..", "...kkppppPPkk..."]
RIO_LEG_STAND = ["....kppkkppk....", "....kbbkkbBk....", "....kkk..kkk...."]
RIO_LEG_A = ["....kppkkppk....", "....kbbk.kkk....", "....kkk........."]
RIO_LEG_B = ["....kppkkppk....", "....kkk.kbBk....", ".........kkk...."]
SPR['rio_f0'] = grid(RIO_HEAD_F + RIO_BODY_F + RIO_LEG_STAND)
SPR['rio_f1'] = grid(RIO_HEAD_F + RIO_BODY_F + RIO_LEG_A)
SPR['rio_f2'] = grid(RIO_HEAD_F + RIO_BODY_F + RIO_LEG_B)
RIO_HEAD_B = [
    "....kkkkkkkk....", "...kyyyyyyyyk...", "..kyyyyyyyyyyk..", "..kRRRRRRRRRRk..", ".kyyyyyyyyyyyyk.", "kYYYYYYYYYYYYYYk",
    ".kkhhhhhhhhhhkk.", ".khhhhhhhhhhHhk.", ".khhhhhhhhhhHHk.", ".khhhhhhhhhhHHk.", "khhhhhhhhhhhHHHk", "khHhhhhHHhhhHHHk",
    ".kkkHHHHHHHHHkk."]
RIO_BODY_B = [
    "...kkptppptpkk..".replace('kk..', 'kk..'), "..kstppttppPsk..", "..kstppppppPsk..", "...kkppppPPkk..."]
SPR['rio_b0'] = grid(RIO_HEAD_B + RIO_BODY_B + RIO_LEG_A)
SPR['rio_b1'] = grid(RIO_HEAD_B + RIO_BODY_B + RIO_LEG_B)
RIO_HEAD_S = [
    "....kkkkkkk.....", "...kyyyyyyyk....", "..kyyyyyyyyyk...", "..kRRRRRRRRRk...", ".kyyyyyyyyyyyk..", "kYYYYYYYYYYYYYYk",
    ".kkhhhhhhhhkkkk.", "..khhhhhssssk...", "..khhhhsssssk...", "..khhHhsssesk...", ".khhhHhssseskk..", ".khHHHhssscssk..",
    "..kkkHsssssmk..."]
RIO_BODY_S0 = ["....kktppkk.....", "....ktpspPk.....", "....ktpspPk.....", "....kkpppPk.....", "....kppkppk.....", "...kbbkkbBk.....", "...kkk..kkk....."]
RIO_BODY_S1 = ["....kktppkk.....", "....ktppsPk.....", "....ktppsPk.....", "....kkpppPk.....", ".....kpppk......", ".....kbbBk......", ".....kkkkk......"]
SPR['rio_s0'] = grid(RIO_HEAD_S + RIO_BODY_S0)
SPR['rio_s1'] = grid(RIO_HEAD_S + RIO_BODY_S1)

# ------------------------------------------------------------ にわとり・ひよこ（16×16、右向き）
HEN_TOP = [
    "................", "..........kk.k..", ".........krrkrk.", ".........kwwwwk.", ".kk.....kwwwewkk", "kwwk....kwwwwwoo",
    "kwwwk..kwwwwwkrk", "kwwwwkkwwwwwwkk.", ".kwwwwwwwwwwwk..", ".kwwwwWWwwwwwk..", ".kwwwWWWWwwwk...", "..kwwwWWwwwwk...",
    "...kkwwwwwkk...."]
SPR['hen0'] = grid(HEN_TOP + [".....kokkok.....", ".....ko.ko......", "....koo.koo....."])
SPR['hen1'] = grid(HEN_TOP + [".....kokkok.....", "....ko...ko.....", "...koo...koo...."])
SPR['hen2'] = grid([
    "................", "................", "................", "................", ".kk.............", "kwwk.....kk.k...",
    "kwwwk...krrkrk..", "kwwwwkkkkwwwwk..", ".kwwwwwwwwwwewk.", ".kwwwwWWwwwwwwk.", ".kwwwWWWWwwkwoo.", "..kwwwWWwwwkkok.",
    "...kkwwwwwkk.k..", ".....kokkok.....", ".....ko.ko......", "....koo.koo....."])
SPR['chick0'] = grid([
    "........", "..kkkk..", ".kllllk.", ".klelloo", "kllllllk", "klLllllk", ".kllllk.", "..ko.ok."])
SPR['chick1'] = grid([
    "..kkkk..", ".kllllk.", ".klelloo", "kllllllk", "klLllllk", ".kllllk.", "..okko..", "........"])

# ------------------------------------------------------------ いぬ・ねこ（16×16、右向き）
SPR['dog0'] = grid([
    "................", "................", "..........kk.kk.", ".kk......kDDkDDk", "kddk.....kDdddDk", "kdfk....kdddeddk",
    ".kdk...kkdddddek", ".kddkkkdddfffffk", "..kdddddddkffmk.", "..kdddddddddkk..", "..kdddddddddk...", "..kddfdddfddk...",
    "..kdk.kdkkdkdk..", "..kfk.kfk.kfkfk.", "..kkk.kkk.kkkkk.", "................"])
SPR['dog1'] = grid([
    "................", "................", "..........kk.kk.", "kk.......kDDkDDk", "kdk......kDdddDk", "kdfk....kdddeddk",
    ".kdk...kkdddddek", ".kddkkkdddfffffk", "..kdddddddkffmk.", "..kdddddddddkk..", "..kdddddddddk...", "..kddfdddfddk...",
    ".kdk.kdk..kdkdk.", ".kfk.kfk..kfkfk.", ".kkk.kkk..kkkkk.", "................"])
SPR['dog2'] = grid([   # おすわり（正面）
    "................", "...kk......kk...", "..kDDk....kDDk..", "..kDDdkkkkdDDk..", "..kDddddddddDk..", "...kddddddddk...",
    "...kdeddddedk...", "...kdffeeffdk...", "...kdfffmfffk...", "....kkffffkk....", "...kddkkkkddk...", "..kddddffdddk...",
    "..kdddffffddkk..", "..kdkdffffdkdk..", "..kfkkfkkfkkfk..", "..kkk.kkkk.kkk.."])
SPR['cat0'] = grid([
    "................", "................", ".kk......k...k..", "kaak....kak.kak.", "kaak....kaakaak.", ".kak....kaaaaak.",
    ".kak...kkaeaaek.", ".kaakkkaaaannak.", "..kaaAaaAakaak..", "..kaaaaaaaakk...", "..kaAaaaAaak....", "..kaaaaaaaak....",
    "..kak.kakkakak..", "..kfk.kfk.kfkfk.", "..kkk.kkk.kkkkk.", "................"])
SPR['cat1'] = grid([
    "................", ".kk.............", "kaak.....k...k..", "kaak....kak.kak.", ".kak....kaakaak.", ".kak....kaaaaak.",
    ".kak...kkaeaaek.", ".kaakkkaaaannak.", "..kaaAaaAakaak..", "..kaaaaaaaakk...", "..kaAaaaAaak....", "..kaaaaaaaak....",
    ".kak.kak..kakak.", ".kfk.kfk..kfkfk.", ".kkk.kkk..kkkkk.", "................"])
SPR['cat2'] = grid([   # おすわり（正面）
    "................", "..kk......kk....", ".kaak....kaak...", ".kanakkkkanak...", ".kaaaaaaaaaak...", ".kaAaaAAaaAak...",
    ".kaeaaaaaaeak...", ".kaaaannaaaak...", "..kaafmmfaak....", "...kkffffkk.kk..", "..kaaaffaaakaak.", "..kaAaffaAakaak.",
    "..kaaaffaaakak..", "..kakaffakakk...", "..kfkkfkfkkfk...", "..kkk.kkkk.kk..."])

# ------------------------------------------------------------ 大きいもの（図形で描いて りんかくを足す）
def tree():
    im = canvas(32, 40); d = ImageDraw.Draw(im)
    d.rectangle((14, 26, 18, 37), fill=hx('#9a6238')); d.rectangle((17, 26, 18, 37), fill=hx('#7a4826'))
    d.polygon([(12, 38), (14, 34), (18, 34), (21, 38)], fill=hx('#9a6238'))
    for (x, y, r) in ((16, 15, 13), (8, 19, 8), (24, 19, 8), (16, 24, 9)):
        d.ellipse((x - r, y - r, x + r, y + r), fill=hx('#3f9140'))
    for (x, y, r) in ((15, 13, 11), (8, 17, 6), (23, 17, 6), (15, 22, 7)):
        d.ellipse((x - r, y - r, x + r, y + r), fill=hx('#57ad48'))
    for (x, y, r) in ((12, 10, 6), (6, 15, 3), (21, 14, 4), (13, 19, 3)):
        d.ellipse((x - r, y - r, x + r, y + r), fill=hx('#7fcf5e'))
    px = im.load(); rnd = random.Random(3)
    for _ in range(26):
        x, y = rnd.randrange(4, 28), rnd.randrange(5, 30)
        if px[x, y][3] and px[x, y][:3] != hx('#9a6238')[:3]: px[x, y] = hx(rnd.choice(['#2f7636', '#93da6c']))
    return outline(im)
SPR['tree'] = tree()

def bush():
    im = canvas(16, 14); d = ImageDraw.Draw(im)
    d.ellipse((1, 3, 14, 12), fill=hx('#3f9140')); d.ellipse((2, 2, 12, 10), fill=hx('#57ad48')); d.ellipse((3, 2, 8, 6), fill=hx('#7fcf5e'))
    px = im.load(); px[10, 6] = hx('#e8564e'); px[6, 8] = hx('#e8564e'); px[12, 9] = hx('#e8564e')
    return outline(im)
SPR['bush'] = bush()

def house():
    im = canvas(48, 50); d = ImageDraw.Draw(im)
    # かべ
    d.rectangle((5, 26, 42, 47), fill=hx('#fbeccb')); d.rectangle((5, 44, 42, 47), fill=hx('#b99a78'))
    d.rectangle((36, 26, 42, 43), fill=hx('#ecd5a8'))
    for y in (31, 37): d.line((5, y, 42, y), fill=hx('#ecd9b0'))
    # えんとつ
    d.rectangle((33, 3, 38, 14), fill=hx('#c9785a')); d.rectangle((32, 2, 39, 4), fill=hx('#a85a40')); d.line((37, 5, 37, 14), fill=hx('#a85a40'))
    # やね
    d.polygon([(1, 27), (10, 8), (37, 8), (46, 27)], fill=hx('#e8564e'))
    d.polygon([(10, 8), (37, 8), (38, 11), (9, 11)], fill=hx('#f58a78'))
    for i, y in enumerate((14, 18, 22)):
        x0 = 8 - i * 2 - 1; x1 = 39 + i * 2 + 1
        d.line((x0, y, x1, y), fill=hx('#c73a3e'))
        for x in range(x0 + 2 + (i % 2) * 3, x1, 6): d.line((x, y - 3, x, y - 1), fill=hx('#c73a3e'))
    d.line((1, 27, 46, 27), fill=hx('#a82c34')); d.line((2, 26, 45, 26), fill=hx('#c73a3e'))
    # ドア
    d.rectangle((20, 33, 27, 47), fill=hx('#9a6238')); d.rectangle((21, 34, 26, 47), fill=hx('#b97b46')); d.line((26, 34, 26, 47), fill=hx('#8a5630'))
    d.point((25, 41), fill=hx('#ffe36e')); d.rectangle((19, 32, 28, 32), fill=hx('#7a4826'))
    # まど
    for x in (9, 32):
        d.rectangle((x, 32, x + 6, 39), fill=hx('#7a4826')); d.rectangle((x + 1, 33, x + 5, 38), fill=hx('#9bdcf7'))
        d.line((x + 3, 33, x + 3, 38), fill=hx('#7a4826')); d.line((x + 1, 35, x + 5, 35), fill=hx('#7a4826'))
        d.point((x + 1, 33), fill=hx('#ffffff')); d.point((x + 2, 33), fill=hx('#ffffff'))
        d.rectangle((x - 1, 40, x + 7, 41), fill=hx('#e8564e')); d.point((x + 1, 40), fill=hx('#ffd84a')); d.point((x + 5, 40), fill=hx('#ffffff')); d.point((x + 3, 40), fill=hx('#ff8fb8'))
    return outline(im)
SPR['house'] = house()

def coop():
    im = canvas(48, 36); d = ImageDraw.Draw(im)
    d.rectangle((6, 16, 41, 33), fill=hx('#e0aa6a')); d.rectangle((36, 16, 41, 33), fill=hx('#c98e50'))
    for x in range(10, 41, 5): d.line((x, 16, x, 33), fill=hx('#c98e50'))
    d.rectangle((6, 31, 41, 33), fill=hx('#a9763f'))
    d.polygon([(2, 17), (9, 4), (38, 4), (45, 17)], fill=hx('#5c94dc'))
    d.polygon([(9, 4), (38, 4), (39, 7), (8, 7)], fill=hx('#8ebaf0'))
    for i, y in enumerate((10, 14)):
        d.line((6 - i * 2, y, 41 + i * 2, y), fill=hx('#4274be'))
    d.line((2, 17, 45, 17), fill=hx('#345fa3'))
    d.rectangle((19, 22, 27, 33), fill=hx('#5a3a22')); d.rectangle((20, 23, 26, 33), fill=hx('#3d2716'))
    d.polygon([(19, 33), (27, 33), (29, 35), (17, 35)], fill=hx('#c98e50'))
    d.ellipse((30, 20, 36, 26), fill=hx('#7a4826')); d.ellipse((31, 21, 35, 25), fill=hx('#9bdcf7'))
    d.rectangle((9, 27, 15, 30), fill=hx('#f8dc7c')); d.line((9, 30, 15, 30), fill=hx('#dcb450'))
    return outline(im)
SPR['coop'] = coop()

def box():
    im = canvas(16, 16); d = ImageDraw.Draw(im)
    d.rectangle((1, 5, 14, 14), fill=hx('#d9a868')); d.rectangle((1, 2, 14, 5), fill=hx('#eec488'))
    d.line((1, 5, 14, 5), fill=hx('#a9763f')); d.line((1, 9, 14, 9), fill=hx('#b98a52')); d.line((12, 6, 12, 14), fill=hx('#b98a52')); d.line((3, 6, 3, 14), fill=hx('#b98a52'))
    d.rectangle((6, 7, 9, 11), fill=hx('#f58fb4')); d.point((7, 8), fill=hx('#ffffff'))
    return outline(im)
SPR['box'] = box()

def sign(arrow=True):
    im = canvas(16, 16); d = ImageDraw.Draw(im)
    d.rectangle((7, 8, 8, 14), fill=hx('#9a6238'))
    d.rectangle((2, 2, 13, 8), fill=hx('#eec488')); d.line((2, 8, 13, 8), fill=hx('#b98a52'))
    if arrow:
        d.line((5, 5, 10, 5), fill=hx('#7a4826')); d.point((9, 4), fill=hx('#7a4826')); d.point((9, 6), fill=hx('#7a4826')); d.point((8, 3), fill=hx('#7a4826')); d.point((8, 7), fill=hx('#7a4826'))
    else:
        im.alpha_composite(grid([".1.1.", "11211", ".1.1.", "..G.."]), (5, 3))
    return outline(im)
SPR['sign_shop'] = sign(True); SPR['sign_flower'] = sign(False)

def fence_h():
    im = canvas(16, 13); d = ImageDraw.Draw(im)
    for y in (3, 8):
        d.rectangle((0, y, 15, y + 1), fill=hx('#eec488')); d.line((0, y + 1, 15, y + 1), fill=hx('#d9a868'))
    o = outline(im); px = o.load()
    for y in (3, 4, 8, 9): px[0, y] = im.load()[0, y]; px[15, y] = im.load()[15, y]
    post = canvas(6, 13); dp = ImageDraw.Draw(post)
    dp.rectangle((1, 1, 4, 12), fill=hx('#eec488')); dp.line((4, 1, 4, 12), fill=hx('#b98a52')); dp.point((1, 1), fill=hx('#f7dcae'))
    o.alpha_composite(outline(post), (5, 0))
    return o
SPR['fence_h'] = fence_h()
def fence_v():
    im = canvas(6, 16); d = ImageDraw.Draw(im)
    d.rectangle((1, 0, 4, 15), fill=hx('#eec488')); d.line((4, 0, 4, 15), fill=hx('#b98a52'))
    return outline(im)
SPR['fence_v'] = fence_v()

def lily():
    im = canvas(8, 6); d = ImageDraw.Draw(im)
    d.ellipse((0, 1, 7, 5), fill=hx('#57ad48')); d.point((3, 3), fill=hx('#62bdec')); d.point((2, 2), fill=hx('#7fcf5e')); d.point((5, 1), fill=hx('#ff8fb8'))
    return im
SPR['lily'] = lily()

def shadow(w):
    im = canvas(w, 5); d = ImageDraw.Draw(im); d.ellipse((0, 0, w - 1, 4), fill=(40, 70, 30, 70)); return im
SPR['shadow12'] = shadow(12); SPR['shadow8'] = shadow(8)


# ------------------------------------------------------------ かざり
SPR['scarecrow'] = grid([
    "......kkkk......", ".....kyyyyk.....", "....kyyyyyyk....", "...kkRRRRRRkk...", "..kYYYYYYYYYYk..", "...kkffffffkk...",
    "....kfeffefk....", "....kffmmffk....", ".....kffffk.....", ".kkkkkk44kkkkkk.", "kQQQk444444kQQQk", ".kkkk4z44z4kkkk.",
    "....k444444k....", "....k4z44z4k....", "....kkk44kkk....", "......kbbk......", "......kbbk......", "......kbbk......",
    "......kbBk......", ".....kkkkkk....."])
SPR['bench'] = grid([
    ".kkkkkkkkkkkkkk.", "kQQQQQQQQQQQQQQk", "kQMMMMMMMMMMMMQk", "kkkkkkkkkkkkkkkk", "kQQQQQQQQQQQQQQk", "kMMMMMMMMMMMMMMk",
    ".kkkkkkkkkkkkkk.", ".kbk........kbk.", ".kbk........kbk.", ".kkk........kkk."])
def pethouse():
    im = canvas(20, 20); d = ImageDraw.Draw(im)
    d.rectangle((3, 9, 16, 18), fill=hx('#fbeccb')); d.rectangle((13, 9, 16, 18), fill=hx('#ecd5a8'))
    d.polygon([(1, 10), (10, 1), (18, 10)], fill=hx('#f58fb4')); d.line((10, 2, 17, 9), fill=hx('#d96a94')); d.line((2, 10, 17, 10), fill=hx('#d96a94'))
    d.rectangle((7, 12, 12, 18), fill=hx('#5a3a22')); d.ellipse((7, 10, 12, 15), fill=hx('#5a3a22'))
    d.point((10, 5), fill=hx('#ffffff')); d.point((9, 6), fill=hx('#ffffff'))
    return outline(im)
SPR['pethouse'] = pethouse()
def windmill(turn):
    im = canvas(34, 48); d = ImageDraw.Draw(im)
    d.polygon([(11, 46), (14, 18), (20, 18), (23, 46)], fill=hx('#fbeccb'))
    d.polygon([(19, 18), (20, 18), (23, 46), (21, 46)], fill=hx('#ecd5a8'))
    d.polygon([(12, 19), (17, 11), (22, 19)], fill=hx('#e8564e')); d.line((17, 12, 21, 18), fill=hx('#c73a3e'))
    d.rectangle((15, 37, 19, 46), fill=hx('#9a6238')); d.rectangle((16, 38, 18, 46), fill=hx('#b97b46'))
    d.rectangle((15, 26, 19, 30), fill=hx('#7a4826')); d.rectangle((16, 27, 18, 29), fill=hx('#9bdcf7'))
    base = outline(im)
    sails = canvas(34, 48); d = ImageDraw.Draw(sails)
    cx, cy = 17, 17
    if not turn:
        for (x0, y0, x1, y1) in ((cx + 1, cy - 15, cx + 4, cy - 4), (cx + 4, cy + 1, cx + 15, cy + 4), (cx - 4, cy + 4, cx - 1, cy + 15), (cx - 15, cy - 4, cx - 4, cy - 1)):
            d.rectangle((x0, y0, x1, y1), fill=hx('#ffffff'))
            if x1 - x0 < y1 - y0:
                for y in range(y0 + 2, y1, 3): d.line((x0, y, x1, y), fill=hx('#c9d6e6'))
            else:
                for x in range(x0 + 2, x1, 3): d.line((x, y0, x, y1), fill=hx('#c9d6e6'))
        d.line((cx, cy - 15, cx, cy + 15), fill=hx('#9a6238')); d.line((cx - 15, cy, cx + 15, cy), fill=hx('#9a6238'))
    else:
        for sx, sy in ((1, -1), (1, 1), (-1, 1), (-1, -1)):
            px_, py_ = -sy, sx   # うでに直角な向き
            pts = []
            for t, wv in ((3, 0), (11, 0), (11, 4), (3, 4)):
                pts.append((cx + sx * t + px_ * wv * .7, cy + sy * t + py_ * wv * .7))
            d.polygon(pts, fill=hx('#ffffff'))
            d.line((cx + sx * 6 + px_ * 0, cy + sy * 6, cx + sx * 6 + px_ * 3, cy + sy * 6 + py_ * 3), fill=hx('#c9d6e6'))
            d.line((cx, cy, cx + sx * 11, cy + sy * 11), fill=hx('#9a6238'))
    sails = outline(sails)
    base.alpha_composite(sails)
    d = ImageDraw.Draw(base)
    d.ellipse((cx - 2, cy - 2, cx + 2, cy + 2), fill=hx('#f8dc7c'), outline=hx(K))
    return base
SPR['windmill0'] = windmill(0); SPR['windmill1'] = windmill(1)
SPR['bubble_ex'] = grid(["..kkkkkk..", ".kwwwwwwk.", "kwwwrrwwwk", "kwwwrrwwwk", "kwwwrrwwwk", "kwwwwwwwwk", "kwwwrrwwwk", ".kwwwwwwk.", "..kkwkkk..", "....k....."])
SPR['bubble_egg'] = grid(["..kkkkkk..", ".kwwwwwwk.", "kwwwkkwwwk", "kwwkffkwwk", "kwkffffkwk", "kwkffffkwk", "kwwkkkkwwk", ".kwwwwwwk.", "..kkwkkk..", "....k....."])


# ============================================================ 第1.5弾：むら・はなのおか・まきば・家の中・町の人
def stone(seed):
    im = Image.new('RGBA', (T, T), hx('#ddd5c6'))
    d = ImageDraw.Draw(im)
    off = 0 if seed % 2 == 0 else 4
    for y in (0, 8):
        d.line((0, y, 15, y), fill=hx('#c2b9a6'))
        for x in ((off + (4 if y else 0)) % 8, (off + (4 if y else 0)) % 8 + 8): d.line((x, y, x, y + 7), fill=hx('#c2b9a6'))
    speckle(im, ['#ebe5d9', '#d1c8b8'], 16, seed)
    return im
SPR['stone0'] = stone(2); SPR['stone1'] = stone(3)
def floor(seed):
    im = Image.new('RGBA', (T, T), hx('#e6bb82'))
    d = ImageDraw.Draw(im)
    for i, y in enumerate((3, 7, 11, 15)):
        d.line((0, y, 15, y), fill=hx('#c99757'))
        x = (seed * 5 + i * 7) % 16; d.line((x, y - 3, x, y), fill=hx('#c99757'))
    speckle(im, ['#eecb9a', '#dcae72'], 10, seed)
    return im
SPR['floor0'] = floor(1); SPR['floor1'] = floor(2)
def wall(base):
    im = Image.new('RGBA', (T, T), hx('#fdf1da'))
    d = ImageDraw.Draw(im)
    for x in (3, 11): d.line((x, 0, x, 15), fill=hx('#f8e3bf'))
    for (x, y) in ((7, 4), (15, 12), (7, 12), (15, 4)): d.point((x, y), fill=hx('#f9c9d8'))
    if base: d.rectangle((0, 12, 15, 15), fill=hx('#b97b46')); d.line((0, 12, 15, 12), fill=hx('#8a5630')); d.line((0, 15, 15, 15), fill=hx('#7a4826'))
    return im
SPR['wall0'] = wall(0); SPR['wall1'] = wall(1)

def building(roof, roof_d, roof_l, aw, icon):
    """お店の建物（48×50）。やね・ひさし・かんばん"""
    im = canvas(48, 50); d = ImageDraw.Draw(im)
    d.rectangle((4, 24, 43, 47), fill=hx('#fbeccb')); d.rectangle((37, 24, 43, 44), fill=hx('#ecd5a8')); d.rectangle((4, 44, 43, 47), fill=hx('#b99a78'))
    d.polygon([(1, 25), (9, 6), (38, 6), (46, 25)], fill=hx(roof))
    d.polygon([(9, 6), (38, 6), (39, 9), (8, 9)], fill=hx(roof_l))
    for i, y in enumerate((12, 16, 20)):
        d.line((7 - i * 2, y, 40 + i * 2, y), fill=hx(roof_d))
    d.line((1, 25, 46, 25), fill=hx(roof_d))
    # ドア
    d.rectangle((6, 31, 14, 47), fill=hx('#9a6238')); d.rectangle((7, 32, 13, 47), fill=hx('#b97b46')); d.point((12, 40), fill=hx('#ffe36e'))
    d.rectangle((8, 34, 12, 37), fill=hx('#9bdcf7'))
    # ショーウィンドウ
    d.rectangle((18, 33, 40, 43), fill=hx('#7a4826')); d.rectangle((19, 34, 39, 42), fill=hx('#bfe9fb'))
    d.line((29, 34, 29, 42), fill=hx('#7a4826')); d.line((20, 35, 23, 35), fill=hx('#ffffff'))
    # ひさし（しましま）
    for x in range(17, 42):
        c = aw if ((x - 17) // 3) % 2 == 0 else '#ffffff'
        d.line((x, 28, x, 32), fill=hx(c))
    d.line((17, 32, 41, 32), fill=hx(roof_d))
    # かんばん
    d.rectangle((18, 12, 29, 23), fill=hx('#fff7e6')); d.rectangle((18, 12, 29, 23), outline=hx(K))
    im.alpha_composite(grid(icon), (20, 14))
    return outline(im)
ICON_SPROUT = ["..i..i..", ".iGi.gi.", ".iGGggi.", "..GGgg..", "...GG...", "...GG...", "..NNNN..", "........"]
ICON_BREAD = ["........", "..OOOO..", ".OddddO.", "OdfdfdOO", "OddddddO", "OddddddO", ".OOOOOO.", "........"]
ICON_BOOK = ["........", ".zz..zz.", "z44zz44z", "z4wzzw4z", "z4wzzw4z", "z44zz44z", ".zzzzzz.", "........"]
SPR['b_seed'] = building('#57ad48', '#3f9140', '#8ad66a', '#63b84a', ICON_SPROUT)
SPR['b_bakery'] = building('#f2a04a', '#d17f28', '#f9c680', '#e8564e', ICON_BREAD)
SPR['b_book'] = building('#9b7fe0', '#7458c2', '#c4b0f4', '#7db7ff', ICON_BOOK)

def barn():
    im = canvas(48, 50); d = ImageDraw.Draw(im)
    d.rectangle((4, 22, 43, 47), fill=hx('#d9534b')); d.rectangle((37, 22, 43, 47), fill=hx('#b83c3a'))
    for x in range(8, 43, 5): d.line((x, 22, x, 47), fill=hx('#c2443f'))
    d.polygon([(1, 23), (8, 12), (16, 4), (31, 4), (39, 12), (46, 23)], fill=hx('#8d96a8'))
    d.polygon([(16, 4), (31, 4), (33, 7), (14, 7)], fill=hx('#b4bccb'))
    d.line((6, 15, 41, 15), fill=hx('#6f7889')); d.line((1, 23, 46, 23), fill=hx('#6f7889'))
    d.rectangle((16, 28, 31, 47), fill=hx('#ffffff')); d.rectangle((17, 29, 30, 47), fill=hx('#a83a36'))
    d.line((17, 29, 30, 47), fill=hx('#ffffff')); d.line((30, 29, 17, 47), fill=hx('#ffffff')); d.line((23, 29, 23, 47), fill=hx('#ffffff')); d.line((24, 29, 24, 47), fill=hx('#ffffff'))
    d.rectangle((20, 10, 27, 17), fill=hx('#ffffff')); d.rectangle((21, 11, 26, 16), fill=hx('#5a3a22'))
    return outline(im)
SPR['barn'] = barn()

def fountain(ph):
    im = canvas(32, 30); d = ImageDraw.Draw(im)
    d.ellipse((1, 12, 30, 28), fill=hx('#b9b1a2')); d.ellipse((1, 10, 30, 25), fill=hx('#d9d2c4'))
    d.ellipse((4, 12, 27, 23), fill=hx('#62bdec')); d.ellipse((6, 13, 25, 21), fill=hx('#8fd3f4'))
    d.rectangle((14, 6, 17, 18), fill=hx('#d9d2c4')); d.line((17, 6, 17, 18), fill=hx('#b9b1a2'))
    d.ellipse((11, 3, 20, 8), fill=hx('#d9d2c4')); d.ellipse((12, 3, 19, 6), fill=hx('#8fd3f4'))
    o = outline(im); px = o.load()
    drops = [(9, 6), (22, 6), (7, 10), (24, 10), (15, 0), (16, 1)] if ph == 0 else [(8, 8), (23, 8), (10, 4), (21, 4), (15, 1), (16, 0)]
    for (x, y) in drops: px[x, y] = hx('#ffffff')
    for (x, y) in ([(8, 17), (20, 15), (14, 20)] if ph == 0 else [(10, 16), (22, 18), (12, 19)]):
        px[x, y] = hx('#ffffff'); px[x + 1, y] = hx('#ffffff')
    return o
SPR['fountain0'] = fountain(0); SPR['fountain1'] = fountain(1)
SPR['lamp'] = grid([
    "..kkkk..", ".kBBBBk.", ".kllllk.", ".klwllk.", ".kllllk.", ".kBBBBk.", "..kBBk..", "...kk...", "...kk...", "...kk...",
    "...kk...", "...kk...", "...kk...", "...kk...", "...kk...", "...kk...", "...kk...", "...kk...", "..kkkk..", ".kkkkkk."])
SPR['rock'] = grid([
    "...kkkkk....", "..kaaaaakk..", ".kaVaaaaaAk.", "kaVaaaaaaAAk", "kaaaaaaaAAAk", "kaaaaaAAAAAk", ".kAAAAAAAAk.", "..kkkkkkkk.."])
SPR['reed'] = grid([
    "..N..N..", "..N..N..", "..N..N..", "..G..G..", "..G..G..", ".gG.gG..", ".gG.gG..", ".gGggG..", "..GgG...", "..GGG..."])
SPR['duck0'] = grid([
    "........kkkk....", ".......kwwewk...", ".......kwwwwoo..", "..kk...kwwwkk...", ".kwwkkkkwwwk....", ".kwwwwwwwwwk....",
    ".kWwwwWWwwwk....", "..kWWwwwwWk.....", "...kkkkkkk......", ".CC..CCC...CC..."])
SPR['duck1'] = grid([
    "................", "........kkkk....", ".......kwwewk...", "..kk...kwwwwoo..", ".kwwkkkkwwwkk...", ".kwwwwwwwwwk....",
    ".kWwwwWWwwwk....", "..kWWwwwwWk.....", "...kkkkkkk......", "CC...CC..CCC...."])
def arrow(dirn):
    rows = ["....kk....", "...kwwk...", "..kw11wk..", ".kw1111wk.", "kw111111wk", "kwww11wwwk", ".kkw11wkk.", "..kw11wk..", "..kwwwwk..", "...kkkk..."]
    im = grid(rows)
    return {'n': im, 's': im.transpose(Image.FLIP_TOP_BOTTOM), 'e': im.transpose(Image.ROTATE_270), 'w': im.transpose(Image.ROTATE_90)}[dirn]
for d_ in 'nsew': SPR['arrow_' + d_] = arrow(d_)
# ---- ガイド（f7）：「つぎは これ！」の きいろい矢印と、えいたんごの カード
def guide(dirn):
    rows = ["...kkkkkkk...", "...k2222uk...", "...k2222uk...", "...k2222uk...", "kkkk2222ukkkk", "k2222222222uk", ".k22222222uk.", "..k222222uk..",
            "...k2222uk...", "....k22uk....", ".....kuk.....", "......k......"]
    im = grid(rows)
    return {'s': im, 'n': im.transpose(Image.FLIP_TOP_BOTTOM), 'e': im.transpose(Image.ROTATE_90), 'w': im.transpose(Image.ROTATE_270)}[dirn]
for d_ in 'nsew': SPR['guide_' + d_] = guide(d_)
SPR['i_card'] = grid([
    "................", "................", "..kkkkkkkkkkkk..", "..kwwwwwwwwwwk..", "..kwwwwqqwwwwk..", "..kwwwqwwqwwwk..",
    "..kwwwqwwqwwwk..", "..kwwwqqqqwwwk..", "..kwwwqwwqwwwk..", "..kwwwqwwqwwwk..", "..kwwwwwwwwwwk..", "..kWWWWWWWWWWk..",
    "..kkkkkkkkkkkk..", "................", "................", "................"])

# ---- 町の人（リオと同じ体つき。色だけ変える）
def recolor(rows, m): return [''.join(m.get(ch, ch) for ch in r) for r in rows]
def npc(name, head, body_map, leg_map):
    body = recolor(RIO_BODY_F, body_map)
    SPR[name + '0'] = grid(head + body + recolor(RIO_LEG_STAND, leg_map))
    SPR[name + '1'] = grid(head + body + recolor(RIO_LEG_A, leg_map))
    SPR[name + '2'] = grid(head + body + recolor(RIO_LEG_B, leg_map))
GRANDPA = [
    "................", "................", ".....kkkkkk.....", "...kkssssssk....", "..kwsssssssswk..", ".kwwsssssssswwk.",
    ".kwssssssssssWk.", ".kwssssssssssWk.", ".kwsCeCkkCeCsWk.", ".kwsCCCssCCCsWk.", ".kWswwwwwwwwsWk.", "..kswwwmmwwwsk..",
    "...kkwwwwwwkk..."]
npc('npc_book', GRANDPA, {'p': 'G', 'P': 'j', 't': 'f', 'T': 'd'}, {'p': 'N', 'P': 'N', 'b': 'B'})
BAKER = [
    "....kkkkkkkk....", "...kwwwwwwwwk...", "..kwwwwwwwwwWk..", "..kwwwwwwwwwWk..", "...kwwwwwwwWk...", "...kWWWWWWWWk...",
    "..kkhhhhhhhhkk..", ".khhhssssssHhhk.", ".khssssssssssHk.", ".khssessssessHk.", "khhssessssessHHk", "khHscssmmsscsHHk",
    ".kkkssssssssSkk."]
npc('npc_bake', BAKER, {'p': 'o', 'P': 'O'}, {'p': 'w', 'P': 'W'})
TRAVEL = [
    "................", ".....kkkkkk.....", "...kk444444kk...", "..k4444444444k..", "..k4444444444k..", ".kzzzzzzzzzzzzkk",
    ".kkBBBBBBBBBBkk.", ".kBBBssssssBBBk.", ".kBssssssssssBk.", ".kBssessssessBk.", ".kBssessssessBk.", ".kBscssmmsscsBk.",
    "..kkrrrrrrrrkk.."]
npc('npc_trav', TRAVEL, {'p': 'g', 'P': 'G', 't': 'g', 'T': 'G'}, {'p': 'M', 'P': 'N'})
KID = [
    "................", "................", "....kk.kk.kk....", "...kHHkHHkHHk...", "..kHHHHHHHHHHk..", ".kHHHHHHHHHHHHk.",
    ".kHHhhhhhhhhHHk.", ".kHhhssssssshHk.", ".kHssssssssssHk.", ".kHssessssessHk.", ".kHssessssessHk.", ".kHscssmmsscsHk.",
    "..kkssssssssSk.."]
npc('npc_kid', KID, {'p': '2', 'P': 'u'}, {'p': 'z', 'P': 'z'})

# ---- 家の中
def bed():
    im = canvas(24, 34); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 23, 6), fill=hx('#b97b46')); d.rectangle((0, 0, 23, 1), fill=hx('#d39a57'))
    d.rectangle((1, 6, 22, 32), fill=hx('#ffffff'))
    d.rounded_rectangle((4, 8, 19, 14), 2, fill=hx('#fff7e6')); d.line((5, 14, 18, 14), fill=hx('#e9e2d2'))
    d.rectangle((1, 16, 22, 32), fill=hx('#f58fb4')); d.rectangle((1, 16, 22, 18), fill=hx('#fbc3d7'))
    d.rectangle((19, 19, 22, 32), fill=hx('#d96a94'))
    for (x, y) in ((5, 22), (12, 26), (7, 29), (15, 21)): d.point((x, y), fill=hx('#ffffff')); d.point((x + 1, y), fill=hx('#fff2a0'))
    d.rectangle((0, 32, 23, 33), fill=hx('#8a5630'))
    return outline(im)
SPR['bed'] = bed()
def bookshelf():
    im = canvas(24, 34); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 23, 33), fill=hx('#b97b46')); d.rectangle((0, 0, 23, 1), fill=hx('#d39a57')); d.rectangle((21, 2, 23, 33), fill=hx('#9a6238'))
    cols = ['#e8564e', '#7db7ff', '#ffd84a', '#63b84a', '#c79bff', '#ff8fb8', '#f7a531', '#ffffff']
    rnd = random.Random(8)
    for y0 in (3, 13, 23):
        d.rectangle((2, y0, 20, y0 + 7), fill=hx('#7a4826'))
        x = 3
        while x < 19:
            w = rnd.choice([2, 2, 3]); h = rnd.choice([6, 7, 7])
            c = rnd.choice(cols); d.rectangle((x, y0 + 8 - h, x + w - 1, y0 + 7), fill=hx(c)); d.point((x, y0 + 8 - h + 1), fill=hx('#ffffff'))
            x += w + (1 if rnd.random() < .3 else 0)
    return outline(im)
SPR['bookshelf'] = bookshelf()
SPR['calendar'] = grid([
    "kkkkkkkkkkkk", "krrrrrrrrrrk", "krwrrrrrrwrk", "kwwwwwwwwwwk", "kwkwkwkwkwwk", "kwwwwwwwwwwk", "kwkwrwkwkwwk",
    "kwwwwwwwwwwk", "kwkwkwkw1wwk", "kwwwwwwwwwwk", "kwkwkwkwkwwk", "kwwwwwwwwwwk", "kkkkkkkkkkkk"])
SPR['backpack'] = grid([
    "....kkkkkk....", "...k111111k...", "..k11111111k..", ".k1111111111k.", ".k1qqqqqqqq1k.", ".k1111111111k.", ".k111kllk111k.",
    ".k111kllk111k.", ".k1111kk1111k.", ".k1111111111k.", ".k1qq1111qq1k.", ".kq11111111qk.", ".kqqqqqqqqqqk.", "..kkkkkkkkkk.."])
def rug():
    im = canvas(46, 26); d = ImageDraw.Draw(im)
    d.ellipse((0, 0, 45, 25), fill=hx('#f9a8c4')); d.ellipse((3, 2, 42, 23), fill=hx('#fde4ee')); d.ellipse((7, 5, 38, 20), fill=hx('#f9c0d4'))
    for (x, y) in ((22, 12), (14, 9), (30, 9), (14, 16), (30, 16)): d.point((x, y), fill=hx('#ffffff')); d.point((x + 1, y), fill=hx('#ffffff')); d.point((x, y + 1), fill=hx('#ffffff')); d.point((x + 1, y + 1), fill=hx('#ffffff'))
    return im
SPR['rug'] = rug()
def table():
    im = canvas(20, 22); d = ImageDraw.Draw(im)
    d.rectangle((0, 8, 19, 13), fill=hx('#d39a57')); d.rectangle((0, 12, 19, 13), fill=hx('#9a6238'))
    d.rectangle((2, 14, 4, 21), fill=hx('#9a6238')); d.rectangle((15, 14, 17, 21), fill=hx('#9a6238'))
    d.rectangle((8, 4, 11, 8), fill=hx('#7db7ff')); d.point((8, 4), fill=hx('#ffffff'))
    im.alpha_composite(grid([".1.2.", "1q1u2", ".G.G.", ".GGG."]), (7, 0))
    return outline(im)
SPR['table'] = table()
def window():
    im = canvas(20, 16); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 19, 15), fill=hx('#b97b46')); d.rectangle((2, 2, 17, 13), fill=hx('#9bdcf7'))
    d.rectangle((2, 9, 17, 13), fill=hx('#86cf5c')); d.ellipse((11, 3, 15, 6), fill=hx('#ffffff'))
    d.line((9, 2, 9, 13), fill=hx('#b97b46')); d.line((10, 2, 10, 13), fill=hx('#b97b46'))
    d.polygon([(2, 2), (6, 2), (2, 10)], fill=hx('#ffd0e2')); d.polygon([(17, 2), (13, 2), (17, 10)], fill=hx('#ffd0e2'))
    return outline(im)
SPR['window'] = window()
SPR['petbed'] = grid([
    "...kkkkkkkkkk...", "..k4444444444k..", ".k44ffffffff44k.", "k44ffffffffff44k", "k4ffffffffffff4k", "k44ffffffffff44k",
    ".kz4444444444zk.", "..kzzzzzzzzzzk..", "...kkkkkkkkkk..."])
SPR['mat'] = grid([
    ".kkkkkkkkkkkkkk.", "kQQQQQQQQQQQQQQk", "kQMQQMQQMQQMQQMk", "kQQQQQQQQQQQQQQk", ".kkkkkkkkkkkkkk."])


# ============================================================ 第2弾の1回目：はたけ・やま（つり）
SPR['carrot_mid'] = grid([
    "................", "................", "......k..k......", ".....kgk.gk.....", "....kigkkgik....", "...kgigkgigGk...",
    "....kgiggigk....", ".....kgGGgk.....", "......kGGk......", ".....kooook.....", "......kkkk......", "................",
    "................", "................", "................", "................"])
SPR['carrot_ripe'] = grid([
    "......k..k......", ".....kgk.gk.....", "...kkigkkgikk...", "..kgigikgigiGk..", "...kgigggigGk...", "....kgiGGigk....",
    ".....kgGGgk.....", "....kkoooOkk....", "...kooooooOOk...", "...kooooooOOk...", "....koooooOk....", "....kooooOOk....",
    ".....koooOk.....", "......koOk......", ".......kk.......", "................"])
SPR['i_carrot'] = grid([
    "................", "......k..k......", ".....kgk.gk.....", "....kgigkgik....", ".....kgGGgk.....", "....kkoooOkk....",
    "...koooooooOk...", "...koOooooOOk...", "....koooooOk....", "....kooOooOk....", ".....koooOk.....", ".....kooOOk.....",
    "......koOk......", "......koOk......", ".......kk.......", "................"])
SPR['wheat_mid'] = grid([
    "................", "................", "................", "...k...k...k....", "..kgk.kgk.kgk...", "..kgk.kgk.kgk...",
    "..kik.kik.kik...", "..kgk.kgk.kgk...", "..kgkkkgkkkgk...", "..kgGkkgGkkgGk..", "...kGk.kGk.kGk..", "...kGk.kGk.kGk..",
    "....k...k...k...", "................", "................", "................"])
SPR['wheat_ripe'] = grid([
    "................", "..kk...kk...kk..", ".kllk.kllk.kllk.", ".klLk.klLk.klLk.", ".kllk.kllk.kllk.", ".kLlk.kLlk.kLlk.",
    ".kllk.kllk.kllk.", "..kLk..kLk..kLk.", "..kuk..kuk..kuk.", "..kuk..kuk..kuk.", "..kuk..kuk..kuk.", "..kuk..kuk..kuk.",
    "...k....k....k..", "................", "................", "................"])
SPR['i_wheat'] = grid([
    "................", ".......kk.......", "......kllk......", ".....kllLlk.....", ".....klLllk.....", ".....kllLlk.....",
    ".....klLllk.....", ".....kllLlk.....", "......klLk......", "......kuuk......", ".......kuk......", ".......kuk......",
    ".......kuk......", ".......kuk......", "........k.......", "................"])
SPR['seed_carrot'] = seedbag([".gGGg.", "kooook", "koooOk", ".kooOk", "..kk.."], '#fff0dc')
SPR['seed_wheat'] = seedbag([".l..l.", "lLllLl", ".l..l.", ".u..u.", ".u..u."], '#f3f7e0')

FISH_BODY = [
    "................", "................", "................", "....kkkkkk......", "..kkaaaaaakk..kk", ".kaaaaaaaaaakkAk",
    "kaeaaaaaaaaaaAAk", "kaaaaaaaaaaaaAAk", ".kaAAAAAAAAAkkAk", "..kkAAAAAAkk..kk", "....kkkkkk......", "................",
    "................", "................", "................", "................"]
def fish(a, A): return grid(recolor(FISH_BODY, {'a': a, 'A': A}))
SPR['i_goldfish'] = fish('o', 'r'); SPR['i_carp'] = fish('F', 'N'); SPR['i_trout'] = fish('C', 'z'); SPR['i_salmon'] = fish('1', 'q')
SPR['i_catfish'] = grid([
    "................", "................", "................", "....kkkkkk......", "..kkAAAAAAkk..kk", ".kAAAAAAAAAAkkBk",
    "kAeAAAAAAAAAABBk", "kAAAAAAAAAAAABBk", "kkvvvvvvvvvvkkBk", "k.kkvvvvvvkk..kk", ".k..kkkkkk......", "................",
    "................", "................", "................", "................"])
SPR['i_shrimp'] = grid([
    "................", "................", "...kk...........", "..krrkkkk.......", ".krrrrrrrkk.....", ".krerrrrrrrk....",
    "..krrrrrrrrrk...", "...kkrrcrrrrk...", ".....kkrrcrrk...", ".......krrrrk...", "......kkrrrk....", ".....krrrkk.....",
    "....krrkk.......", "....kkk.........", "................", "................"])
SPR['i_crab'] = grid([
    "................", "................", ".kk..........kk.", "krrk........krrk", "krkk........kkrk", ".krk.kkkkkk.krk.",
    "..krkrrrrrrkrk..", "...krrerrerrk...", "...krrrrrrrrk...", "..kkrrrrrrrrkk..", ".krkkrrrrrrkkrk.", ".kk.kkkkkkkk.kk.",
    "..k.k.k..k.k.k..", "................", "................", "................"])
SPR['i_eel'] = grid([
    "................", "................", "................", "................", "..kkkk..........", ".kGGGGkk....kkk.",
    "kGeGGGGGkkkkGGGk", "kGGGGGGGGGGGGGjk", ".kkjjjGGGGGGjjk.", "....kkkjjjjkkk..", ".......kkkk.....", "................",
    "................", "................", "................", "................"])
SPR['i_bait'] = grid([
    "................", "................", "....kkkkkkkk....", "...kaaaaaaaak...", "...kkkkkkkkkk...", "...kzzzzzzzzk...",
    "...kz444444zk...", "...kz4c44c4zk...", "...kz44cc44zk...", "...kz4c44c4zk...", "...kz444444zk...", "...kzzzzzzzzk...",
    "....kkkkkkkk....", "................", "................", "................"])
SPR['bobber'] = grid(["..kkkk..", ".krrrrk.", ".krrrrk.", ".kwwwwk.", ".kwwwwk.", "..kkkk..", "...kk...", "........"])
SPR['bucket'] = grid([
    "..kkkkkk..", ".k......k.", "kkkkkkkkkk", "kaVaaaaaAk", "kaVaaaaaAk", ".kaaaaaAk.", ".kaaaaaAk.", ".kaaaaAAk.", "..kAAAAk..", "..kkkkkk.."])
SPR['sign_row'] = grid([
    ".kkkkkkkkkk.", "kQQQQQQQQQQk", "kQgQQQQQQgQk", "kQGgQQQQgGQk", "kQQGQQQQGQQk", "kQQQQQQQQQQk", ".kkkkkkkkkk.",
    ".....kk.....", ".....kk.....", ".....kk.....", ".....kk.....", "....kkkk...."])
def pier():
    im = canvas(16, 38); d = ImageDraw.Draw(im)
    d.rectangle((1, 0, 14, 37), fill=hx('#d39a57'))
    for y in range(3, 38, 4): d.line((1, y, 14, y), fill=hx('#9a6238'))
    d.line((1, 0, 1, 37), fill=hx('#b97b46')); d.line((14, 0, 14, 37), fill=hx('#b97b46'))
    for (x, y) in ((0, 0), (13, 0), (0, 18), (13, 18)): d.rectangle((x, y, x + 2, y + 3), fill=hx('#7a4826'))
    return im
SPR['pier'] = pier()
def pine():
    im = canvas(22, 36); d = ImageDraw.Draw(im)
    d.rectangle((9, 28, 12, 34), fill=hx('#7a4826')); d.line((12, 28, 12, 34), fill=hx('#5a3416'))
    for i, (top, w) in enumerate(((0, 6), (8, 8), (16, 10))):
        d.polygon([(11, top), (11 - w, top + 13), (11 + w, top + 13)], fill=hx('#2f7636'))
        d.polygon([(11, top + 1), (11 - w + 2, top + 12), (10, top + 12)], fill=hx('#3f9140'))
        d.point((9, top + 6), fill=hx('#63b84a')); d.point((8, top + 9), fill=hx('#63b84a'))
    return outline(im)
SPR['pine'] = pine()
def mountains():
    im = Image.new('RGBA', (144, 56), hx('#bfe6fb')); d = ImageDraw.Draw(im)
    for y in range(0, 20): d.line((0, y, 143, y), fill=hx('#a8dcf8') if y < 8 else hx('#b4e1fa'))
    for (x, y, w) in ((18, 8, 16), (104, 5, 20), (62, 12, 12)):
        d.ellipse((x, y, x + w, y + 5), fill=hx('#ffffff')); d.ellipse((x + 4, y - 3, x + w - 3, y + 3), fill=hx('#ffffff'))
    # とおくの山
    for (cx, top, half, col, sn) in ((34, 6, 42, '#8fa6c4', 12), (108, 2, 50, '#7f97b8', 14), (70, 14, 34, '#9db3cf', 9)):
        d.polygon([(cx, top), (cx - half, 54), (cx + half, 54)], fill=hx(col))
        d.polygon([(cx, top), (cx - sn, top + sn + 2), (cx - sn // 3, top + sn - 2), (cx, top + sn + 3), (cx + sn // 3, top + sn - 3), (cx + sn, top + sn + 2)], fill=hx('#ffffff'))
        d.polygon([(cx, top), (cx + half, 54), (cx + half // 3, 54)], fill=hx('#6f86a6'))
    # てまえの おか
    d.ellipse((-30, 36, 60, 80), fill=hx('#57ad48')); d.ellipse((40, 40, 130, 84), fill=hx('#63b84a')); d.ellipse((100, 34, 180, 80), fill=hx('#57ad48'))
    d.rectangle((0, 52, 143, 55), fill=hx('#86cf5c'))
    return im
SPR['mountains'] = mountains()
def waterfall(ph):
    im = canvas(26, 44); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 25, 43), fill=hx('#9aa3b2')); d.rectangle((0, 0, 4, 43), fill=hx('#7f8898')); d.rectangle((21, 0, 25, 43), fill=hx('#7f8898'))
    d.rectangle((6, 0, 19, 43), fill=hx('#8fd3f4'))
    for x in range(7, 19, 2):
        for y in range((x * 3 + ph * 4) % 8, 44, 8): d.line((x, y, x, min(43, y + 3)), fill=hx('#ffffff'))
    d.rectangle((4, 38, 21, 43), fill=hx('#d8f4ff'))
    for x in range(5, 21, 3): d.point((x + ph, 37), fill=hx('#ffffff'))
    return outline(im)
SPR['waterfall0'] = waterfall(0); SPR['waterfall1'] = waterfall(1)
def well():
    im = canvas(18, 24); d = ImageDraw.Draw(im)
    d.polygon([(0, 7), (9, 0), (17, 7)], fill=hx('#e8564e')); d.line((9, 1, 16, 7), fill=hx('#c73a3e'))
    d.rectangle((2, 7, 3, 16), fill=hx('#9a6238')); d.rectangle((14, 7, 15, 16), fill=hx('#9a6238'))
    d.ellipse((1, 13, 16, 23), fill=hx('#b9b1a2')); d.ellipse((1, 12, 16, 20), fill=hx('#d9d2c4')); d.ellipse((4, 13, 13, 18), fill=hx('#4ba9dc'))
    d.line((9, 7, 9, 13), fill=hx('#7a4826'))
    return outline(im)
SPR['well'] = well()


# ============================================================ 第2弾の2回目：建物の中（なや・とりごや・しゅっかごや・パンや・ほんや）
def straw(seed):
    im = Image.new('RGBA', (T, T), hx('#edd58e'))
    speckle(im, ['#f6e4a6', '#dcc070', '#dcc070'], 34, seed)
    px = im.load(); rnd = random.Random(seed * 3)
    for _ in range(5):
        x, y = rnd.randrange(0, 12), rnd.randrange(1, 15)
        for i in range(4): px[x + i, y] = hx('#c9a955')
    return im
SPR['straw0'] = straw(1); SPR['straw1'] = straw(2)
def tile(alt):
    im = Image.new('RGBA', (T, T), hx('#fff6e6')); d = ImageDraw.Draw(im)
    a, b = ('#fbd9e3', '#fff6e6') if alt == 0 else ('#fff6e6', '#fbd9e3')
    d.rectangle((0, 0, 7, 7), fill=hx(a)); d.rectangle((8, 8, 15, 15), fill=hx(a)); d.rectangle((8, 0, 15, 7), fill=hx(b)); d.rectangle((0, 8, 7, 15), fill=hx(b))
    d.line((0, 7, 15, 7), fill=hx('#f3c9d4')); d.line((7, 0, 7, 15), fill=hx('#f3c9d4')); d.line((0, 15, 15, 15), fill=hx('#f3c9d4')); d.line((15, 0, 15, 15), fill=hx('#f3c9d4'))
    return im
SPR['tile0'] = tile(0); SPR['tile1'] = tile(1)
def woodwall(base):
    im = Image.new('RGBA', (T, T), hx('#c98e50')); d = ImageDraw.Draw(im)
    for x in (0, 5, 10, 15): d.line((x, 0, x, 15), fill=hx('#a9763f'))
    for (x, y) in ((2, 4), (7, 10), (12, 6)): d.point((x, y), fill=hx('#b97b46')); d.point((x + 1, y), fill=hx('#b97b46'))
    if base: d.rectangle((0, 12, 15, 15), fill=hx('#8a5630')); d.line((0, 12, 15, 12), fill=hx('#6a3e1e'))
    return im
SPR['wood0'] = woodwall(0); SPR['wood1'] = woodwall(1)

SPR['cow0'] = grid([
    "........................", ".................k...k..", "................kwkkkwk.", "..kkkkkkkkkkkkkkwwwwwwk.", ".kwwwwwBBBwwwwwwwewwewk.", "kkwwwwBBBBBwwwwwwwwwwwk.",
    "kwkwwwBBBBwwwwBBwnnnnnk.", "k.kwwwwBBwwwwBBBwnennek.", "..kwwwwwwwwwwwBBwknnnnk.", "..kwwwwwwwwwwwwwwk.kkk..", "..kwwwwwwwwwwwwwwk......", "..kwwkkkknnkkkwwwk......",
    "..kwwk..knnk.kwwk.......", "..kwwk...kk..kwwk.......", "..kBBk.......kBBk.......", "..kkkk.......kkkk......."])
SPR['cow1'] = grid([
    "........................", ".................k...k..", "................kwkkkwk.", "..kkkkkkkkkkkkkkwwwwwwk.", ".kwwwwwBBBwwwwwwwewwewk.", "kkwwwwBBBBBwwwwwwwwwwwk.",
    "kwkwwwBBBBwwwwBBwnnnnnk.", ".kkwwwwBBwwwwBBBwnennek.", "..kwwwwwwwwwwwBBwknnnnk.", "..kwwwwwwwwwwwwwwk.kkk..", "..kwwwwwwwwwwwwwwk......", "..kwwkkkknnkkkwwwk......",
    ".kwwk...knnk..kwwk......", ".kwwk....kk...kwwk......", ".kBBk.........kBBk......", ".kkkk.........kkkk......"])
SPR['sheep0'] = grid([
    "....................", "....kkk.kkk.kkk.....", "...kwwwkwwwkwwwk.kk.", "..kwwwwwwwwwwwwwkBBk", ".kwwwwwwwwwwwwwkBBBk", ".kwwwWwwwwWwwwwkBeBk",
    ".kwwwwwwwwwwwwwkBBBk", ".kwwwwwWwwwwwWwwkBk.", "..kwwwwwwwwwwwwwkk..", "...kkwwwkkkwwwkk....", "....kBBk...kBBk.....", "....kBBk...kBBk.....",
    "....kkkk...kkkk....."])
SPR['sheep1'] = grid([
    "....................", "....kkk.kkk.kkk.....", "...kwwwkwwwkwwwk.kk.", "..kwwwwwwwwwwwwwkBBk", ".kwwwwwwwwwwwwwkBBBk", ".kwwwWwwwwWwwwwkBeBk",
    ".kwwwwwwwwwwwwwkBBBk", ".kwwwwwWwwwwwWwwkBk.", "..kwwwwwwwwwwwwwkk..", "...kkwwwkkkwwwkk....", "...kBBk.....kBBk....", "...kBBk.....kBBk....",
    "...kkkk.....kkkk...."])
SPR['i_milk'] = grid([
    "................", ".....kkkkkk.....", ".....kzzzzk.....", "....kkkkkkkk....", "....kwwwwwWk....", "...kwwwwwwwWk...",
    "...kwwwwwwwWk...", "...kw444444Wk...", "...kw4w44w4Wk...", "...kw444444Wk...", "...kwwwwwwwWk...", "...kwwwwwwWWk...",
    "...kwwwwwWWWk...", "....kkkkkkkk....", "................", "................"])
SPR['i_wool'] = grid([
    "................", "................", "....kkk..kkk....", "...kwwwkkwwwk...", "..kwwwwwwwwwwk..", ".kwwwwWwwwwwwWk.",
    ".kwwwwwwwwWwwWk.", ".kwwWwwwwwwwwWk.", "..kwwwwwWwwwWk..", ".kwwwwwwwwwwwWk.", ".kwwwWwwwwwWWWk.", "..kwwwwwwwWWWk..",
    "...kkWWWWWWkk...", ".....kkkkkk.....", "................", "................"])
SPR['i_bread'] = grid([
    "................", "................", "................", "....kkkkkkkk....", "..kkddddddddkk..", ".kddfddfddfdddk.",
    ".kdfddfddfddfdk.", ".kddddddddddDDk.", ".kddddddddddDDk.", ".kdddddddddDDDk.", "..kDDDDDDDDDDk..", "...kkkkkkkkkk...",
    "................", "................", "................", "................"])
SPR['i_book'] = grid([
    "................", "................", "...kkkkkkkkkk...", "..k1111111111k..", "..k1qqqqqqqq1k..", "..k1q111111q1k..",
    "..k1q1llll1q1k..", "..k1q1llll1q1k..", "..k1q111111q1k..", "..k1qqqqqqqq1k..", "..k1111111111k..", "..kwwwwwwwwwwk..",
    "..kkkkkkkkkkkk..", "................", "................", "................"])
def box_(w, h, top, side, band=None):
    im = canvas(w, h); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, w - 1, h - 1), fill=hx(side)); d.rectangle((0, 0, w - 1, max(2, h // 3)), fill=hx(top))
    if band: d.line((0, max(2, h // 3), w - 1, max(2, h // 3)), fill=hx(band))
    return im
def hay():
    im = canvas(20, 16); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 2, 19, 15), 3, fill=hx('#e6c55e')); d.rounded_rectangle((0, 2, 19, 7), 3, fill=hx('#f6dc7c'))
    for x in (6, 13): d.line((x, 2, x, 15), fill=hx('#b98a2c'))
    speckle(im, ['#d2ae48', '#fbe89a'], 20, 4)
    return outline(im)
SPR['hay'] = hay()
SPR['milkcan'] = grid([
    "....kkkk....", "...kaaaak...", "....kaak....", "...kaaaak...", "..kaVaaaAk..", ".kaVaaaaaAk.", ".kaVaaaaaAk.", ".kaaaaaaaAk.", ".kaaaaaaaAk.",
    ".kaaaaaaAAk.", ".kaaaaaaAAk.", ".kaaaaaAAAk.", ".kaaaaAAAAk.", "..kAAAAAAk..", "...kkkkkk..."])
SPR['basket'] = grid([
    "................", "....kkkkkkkk....", "..kkwwwwwwwwkk..", ".kwwwwWwwwwwwwk.", ".kQQQQQQQQQQQQk.", ".kQMQMQMQMQMQMk.", ".kMQMQMQMQMQMQk.",
    ".kQMQMQMQMQMQMk.", "..kMQMQMQMQMQk..", "..kQMQMQMQMQMk..", "...kkkkkkkkkk..."])
SPR['basket_e'] = grid([
    "................", "................", "..kkkkkkkkkkkk..", ".kNNNNNNNNNNNNk.", ".kQQQQQQQQQQQQk.", ".kQMQMQMQMQMQMk.", ".kMQMQMQMQMQMQk.",
    ".kQMQMQMQMQMQMk.", "..kMQMQMQMQMQk..", "..kQMQMQMQMQMk..", "...kkkkkkkkkk..."])
def nest(n):
    im = canvas(26, 18); d = ImageDraw.Draw(im)
    d.rectangle((0, 4, 25, 17), fill=hx('#b97b46')); d.rectangle((0, 4, 25, 6), fill=hx('#d39a57')); d.rectangle((2, 7, 23, 15), fill=hx('#7a4826'))
    d.ellipse((3, 8, 22, 17), fill=hx('#e6c55e')); d.ellipse((5, 8, 20, 13), fill=hx('#f6dc7c'))
    for i in range(n):
        x = 6 + i * 5
        d.ellipse((x, 6, x + 4, 12), fill=hx('#ffffff')); d.point((x + 3, 10), fill=hx('#e9e2d2')); d.arc((x, 6, x + 4, 12), 0, 360, fill=hx(K))
    return outline(im)
for n_ in range(4): SPR['nest%d' % n_] = nest(n_)
def shipbox():
    im = canvas(34, 26); d = ImageDraw.Draw(im)
    d.rectangle((0, 8, 33, 25), fill=hx('#d9a868')); d.rectangle((0, 2, 33, 8), fill=hx('#eec488'))
    d.line((0, 8, 33, 8), fill=hx('#a9763f')); d.line((0, 16, 33, 16), fill=hx('#b98a52'))
    for x in (5, 28): d.line((x, 9, x, 25), fill=hx('#b98a52'))
    d.rectangle((13, 11, 20, 20), fill=hx('#f58fb4')); d.rectangle((15, 13, 18, 18), fill=hx('#ffffff')); d.point((16, 15), fill=hx('#f58fb4'))
    return outline(im)
SPR['shipbox'] = shipbox()
def board():
    im = canvas(26, 20); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 25, 19), fill=hx('#9a6238')); d.rectangle((2, 2, 23, 17), fill=hx('#3d6b4a'))
    for y in (5, 8, 11, 14): d.line((4, y, 15, y), fill=hx('#e9f5e0')); d.line((18, y, 21, y), fill=hx('#ffe36e'))
    return outline(im)
SPR['board'] = board()
def desk():
    im = canvas(26, 22); d = ImageDraw.Draw(im)
    d.rectangle((0, 8, 25, 13), fill=hx('#d39a57')); d.rectangle((0, 12, 25, 13), fill=hx('#9a6238'))
    d.rectangle((2, 14, 4, 21), fill=hx('#9a6238')); d.rectangle((21, 14, 23, 21), fill=hx('#9a6238'))
    d.rectangle((7, 4, 18, 9), fill=hx('#ffffff')); d.line((12, 4, 12, 9), fill=hx('#cfc6b3')); d.rectangle((7, 9, 18, 9), fill=hx('#e8564e'))
    for y in (6, 7): d.line((8, y, 11, y), fill=hx('#9a9fae')); d.line((14, y, 17, y), fill=hx('#9a9fae'))
    return outline(im)
SPR['desk'] = desk()
def counter():
    im = canvas(64, 22); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 63, 6), fill=hx('#eec488')); d.rectangle((0, 6, 63, 21), fill=hx('#c98e50'))
    d.line((0, 6, 63, 6), fill=hx('#a9763f'))
    for x in range(8, 64, 12): d.line((x, 7, x, 21), fill=hx('#a9763f'))
    d.rectangle((0, 19, 63, 21), fill=hx('#8a5630'))
    return outline(im)
SPR['counter'] = counter()
def breadshelf():
    im = canvas(32, 36); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 31, 35), fill=hx('#b97b46')); d.rectangle((0, 0, 31, 1), fill=hx('#d39a57'))
    for y0 in (3, 14, 25):
        d.rectangle((2, y0, 29, y0 + 8), fill=hx('#fff7e6')); d.line((2, y0 + 8, 29, y0 + 8), fill=hx('#8a5630'))
        for i, x in enumerate((4, 13, 22)):
            c = ('#eeb169', '#d98416', '#f7a531')[(i + y0) % 3]
            d.ellipse((x, y0 + 3, x + 6, y0 + 8), fill=hx(c)); d.point((x + 2, y0 + 4), fill=hx('#fff3dc'))
    return outline(im)
SPR['breadshelf'] = breadshelf()
def oven():
    im = canvas(30, 32); d = ImageDraw.Draw(im)
    d.rectangle((0, 4, 29, 31), fill=hx('#c9785a')); d.rectangle((0, 4, 29, 7), fill=hx('#dc9478'))
    for y in range(10, 32, 5):
        d.line((0, y, 29, y), fill=hx('#a85a40'))
        for x in range((y % 2) * 4, 30, 8): d.line((x, y - 4, x, y), fill=hx('#a85a40'))
    d.rectangle((8, 16, 21, 28), fill=hx('#3d2716')); d.ellipse((8, 12, 21, 22), fill=hx('#3d2716'))
    d.rectangle((10, 23, 19, 28), fill=hx('#f7a531')); d.rectangle((12, 25, 17, 28), fill=hx('#ffe36e'))
    d.rectangle((12, 0, 17, 4), fill=hx('#a85a40'))
    return outline(im)
SPR['oven'] = oven()
SPR['sack'] = grid([
    "....kkkkkk....", "...kffffffk...", "....kkRRkk....", "...kffffffk...", "..kffffffffk..", ".kffffffffffk.", ".kffkddkddffk.", ".kffkddkddfdk.",
    ".kfffffffffdk.", ".kffffffffddk.", ".kfffffffdddk.", "..kkkkkkkkkk.."])
def shed():
    im = canvas(20, 28); d = ImageDraw.Draw(im)
    d.rectangle((2, 12, 17, 26), fill=hx('#e0aa6a')); d.rectangle((14, 12, 17, 26), fill=hx('#c98e50'))
    d.polygon([(0, 13), (9, 2), (19, 13)], fill=hx('#f58fb4')); d.line((10, 3, 18, 12), fill=hx('#d96a94')); d.line((1, 13, 18, 13), fill=hx('#d96a94'))
    d.rectangle((6, 17, 12, 26), fill=hx('#5a3a22')); d.rectangle((7, 18, 11, 26), fill=hx('#3d2716'))
    d.rectangle((7, 7, 11, 10), fill=hx('#ffffff')); d.point((9, 8), fill=hx('#f58fb4'))
    return outline(im)
SPR['shed'] = shed()


SPR['i_map'] = grid([
    "................", "................", "..kkkk....kkkk..", ".kffffkkkkffffk.", ".kfggfffffffzfk.", ".kfggffrrfffzfk.",
    ".kffffrrrrffzfk.", ".kfdffrwwrfzzfk.", ".kfdfffrrffzffk.", ".kfddfffrfzzffk.", ".kffddffffzfffk.", ".kfffdddffzfffk.",
    ".kffffkkkkffffk.", "..kkkk....kkkk..", "................", "................"])


# ============================================================ f6：じゃまもの・道具・かたい土
def soil_hard():
    im = canvas(T, T); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, 15, 15), 3, fill=hx('#a8935f'))
    d.rounded_rectangle((1, 1, 14, 14), 2, fill=hx('#d9c898'))
    speckle(im, ['#cbb882', '#e6d8ac', '#c2ad76'], 26, 9, box=(2, 2, 14, 14))
    px = im.load()
    for (x, y) in ((3, 4), (10, 3), (6, 10), (12, 11)):
        px[x, y] = hx('#7fbf5a'); px[x + 1, y - 1] = hx('#7fbf5a'); px[x, y - 1] = hx('#93da6c')
    for (x, y) in ((7, 6), (4, 12), (11, 7)): px[x, y] = hx('#a8935f'); px[x + 1, y] = hx('#a8935f')
    return im
SPR['soil_hard'] = soil_hard()
SPR['junk_rock'] = grid([
    "................", "................", "................", "................", "....kkkkk.......", "...kaaaaakk.....", "..kaVaaaaaAk....", ".kaVaaaaaaAAk...",
    ".kaaaaaaaAAAk...", ".kaaaaaAAAAAk...", "..kAAAAAAAAk....", "...kkkkkkkk.....", "................", "................", "................", "................"])
SPR['junk_bigrock0'] = grid([
    "................", "....kkkkkkk.....", "...kaaaaaaakk...", "..kaVVaaaaaaak..", ".kaVVaaaaaaaaAk.", ".kaVaaaaaaaaAAk.", "kaaaaaaaaaaaAAAk", "kaaaaaaaaaaAAAAk",
    "kaaaaaaaaaAAAAAk", "kaaaaaaaAAAAAAAk", ".kaaaaAAAAAAAAk.", ".kAAAAAAAAAAAAk.", "..kkAAAAAAAAkk..", "....kkkkkkkk....", "................", "................"])
SPR['junk_bigrock1'] = grid([
    "................", "....kkkkkkk.....", "...kaaaakaakk...", "..kaVVaakaaaak..", ".kaVVaaakaaaaAk.", ".kaVaaakkaaaAAk.", "kaaaaaakaaaaAAAk", "kaaakkkkaaaAAAAk",
    "kaaakaaaakAAAAAk", "kaaaaaaaAkkAAAAk", ".kaaaaAAAAkAAAk.", ".kAAAAAAAAkAAAk.", "..kkAAAAAAAAkk..", "....kkkkkkkk....", "................", "................"])
SPR['junk_branch'] = grid([
    "................", "................", "................", "..........kk....", ".........kMMk...", "..kk....kMNk....", ".kMMkk.kMNk.kk..", "..kNMMkMMkkkMMk.",
    "...kkNMMMMMMNk..", ".....kkNMMNkk...", ".......kNMk.....", "........kNk.....", ".........kk.....", "................", "................", "................"])
SPR['i_stone'] = grid([
    "................", "................", "................", "......kkkkk.....", "....kkaaaaakk...", "...kaVVaaaaaAk..", "..kaVaaaaaaaAAk.", "..kaaaaaaaaAAAk.",
    "..kaaaaaaaAAAAk.", "..kaaaaaAAAAAAk.", "...kAAAAAAAAAk..", "....kkkkkkkkk...", "................", "................", "................", "................"])
SPR['i_wood'] = grid([
    "................", "................", "................", "....kkkkkkkkkk..", "...kQQQQQQQQQMk.", "..kQdQQQQQQQMNMk", "..kQddQQQQQQMNMk", "..kQQQQQQQQQMMMk",
    "...kMMMMMMMMMMk.", "....kkkkkkkkkk..", "................", "................", "................", "................", "................", "................"])
# 道具（ふりあげた形。ふりおろした形は90度まわして作る）
TOOLS = {
    'hoe': ["..........kkkk", ".........kaaak", "........kaaAk.", ".......kMkkk..", "......kMk.....", ".....kMk......", "....kMk.......", "...kMk........",
            "..kMk.........", ".kMk..........", "kMk...........", "kk............", "..............", ".............."],
    'hammer': ["........kkkk..", ".......kaaaak.", "......kaaaaAAk", ".....kkaaAAAk.", "....kMkkAAAk..", "...kMk.kkkk...", "..kMk.........", ".kMk..........",
               "kMk...........", "kk............", "..............", "..............", "..............", ".............."],
    'sickle': [".....kkkkk....", "...kkaaaaak...", "..kaaakkkaak..", ".kaakk...kak..", ".kak......kk..", ".kak..........", "..kak.........", "..kMk.........",
               ".kMk..........", "kMk...........", "kk............", "..............", "..............", ".............."],
    'axe': ["......kkk.....", ".....kaaak....", "....kaaaaak...", "...kkMkaaak...", "..kMk.kaak....", ".kMk...kk.....", "kMk...........", "kk............",
            "..............", "..............", "..............", "..............", "..............", ".............."],
}
TOOLS['can'] = ["..............", "......kkkk....", ".....k....k...", "..kkkkkkkkkk..", "kkk4444444zkk.", "k.k4444444zk.k", "..k4w44444zk.k", "..k4444444zkk.",
                "..k4444444zk..", "..kzzzzzzzzk..", "...kkkkkkkk...", "..............", "..............", ".............."]   # f13：じょうろ
for name, rows in TOOLS.items():
    im = grid(rows)
    SPR['t_' + name + '0'] = im
    SPR['t_' + name + '1'] = im.transpose(Image.ROTATE_270)
SPR['bin'] = grid([
    ".kkkkkkkkkkkkkk.", "kQQQQQQQQQQQQQQk", "kQkkkkkkkkkkkkQk", "kQk1111111111kQk", "kkkkkkkkkkkkkkkk", "kQQQMQQQQQQMQQQk", "kQQQMQQ11QQMQQQk", "kQQQMQ1ww1QMQQQk",
    "kQQQMQ1ww1QMQQQk", "kQQQMQQ11QQMQQQk", "kMMMMMMMMMMMMMMk", ".kkkkkkkkkkkkkk."])

# ------------------------------------------------------------ タネやさん（32×32 の かお）
SPR['shop_lady'] = grid([
    "................................", "..........kkkkkkkkkkkk..........", "........kkggggggggggggkk........", ".......kgggigggggggigggGk.......",
    "......kggggggggigggggggGGk......", "......kgggiggggggggigggGGk......", ".....kkGGGGGGGGGGGGGGGGGGkk.....", ".....khhhhhhhhhhhhhhhhhhhHk.....",
    "....khhhhhsssssssssshhhhhHHk....", "....khhhssssssssssssssshhHHk....", "....khhsssssssssssssssssSHHk....", "....khhsssssssssssssssssSHHk....",
    "....khssskksssssssskkssssSHk....", "....khssskksssssssskkssssSHk....", "....khsssssssssssssssssssSHk....", "....khscccsssssssssscccssSHk....",
    "....khscccsskssssksscccssSHk....", ".....ksssssssmmmmsssssssSSk.....", ".....kssssssssssssssssssSSk.....", "......kssssssssssssssssSSk......",
    ".......kkssssssssssssSSkk.......", ".........kkkssssssSSkkk.........", "......kkkwwwkkkkkkkkwwwkkk......", "....kkoowwwwwwwwwwwwwwwwookk....",
    "...kooooowwwwwwwwwwwwwwoooook...", "..koooooookwwwwwwwwwwkoooooook..", "..koooooooookkwwwwkkooooooooOk..", ".kooooooooooookkkkoooooooooOOOk.",
    ".koooooooooooooooooooooooooOOOk.", ".kooooolooooooooooooooolooooOOk.", ".koooooooooooooooooooooooooOOOk.", ".kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk."])

# ------------------------------------------------------------ f9：もり・うみ・みさき（とうだい）
def sand(seed):
    im = Image.new('RGBA', (T, T), hx('#f6e7b8'))
    speckle(im, ['#ead7a0', '#fff6d8', '#ead7a0'], 26, seed)
    return im
SPR['sand0'] = sand(71); SPR['sand1'] = sand(72)
SPR['i_mushroom'] = grid([
    "................", "................", ".....kkkkkk.....", "...kkrrrrrrkk...", "..krrwrrrrwrrk..", ".krrrrrrwrrrrrk.",
    ".krwrrrrrrrrwrk.", ".krrrrrwwrrrrrk.", "..kkkkkkkkkkkk..", ".....kffffk.....", ".....kfffdk.....", ".....kfffdk.....",
    ".....kffddk.....", "......kkkk......", "................", "................"])
SPR['i_nut'] = grid([
    "................", "................", ".......kk.......", "......kHHk......", "....kkHHHHkk....", "...kHHHHHHHHk...",
    "...kHbHbHbHbk...", "...kkkkkkkkkk...", "...kQQQQQQQMk...", "...kQwQQQQMMk...", "...kQQQQQQMMk...", "....kQQQQMMk....",
    "....kQQQMMMk....", ".....kQMMMk.....", "......kkkk......", "................"])
SPR['i_shell'] = grid([
    "................", "................", "................", ".....kkkkkk.....", "...kknnnnnnkk...", "..knnUnnnnUnnk..",
    ".knnUnnUUnnUnnk.", ".knUnnUnnUnnUnk.", ".knUnnUnnUnnUnk.", "..knUnUnnUnUnk..", "...knUnnnnUnk...", "....kkUnnUkk....",
    ".....kknnkk.....", ".......kk.......", "................", "................"])
SPR['i_starfish'] = grid([
    "................", ".......kk.......", "......kook......", "......kook......", ".....koooOk.....", ".kkkkkooooOkkkk.",
    "kooooooooooooOOk", ".kooooowooooOOk.", "..kkooooooOOkk..", "....koooooOk....", "...kooooooOOk...", "...koookkoOOk...",
    "..kookk..kkOOk..", "..kkk......kkk..", "................", "................"])
SPR['i_sardine'] = fish('x', 'A'); SPR['i_mackerel'] = fish('4', 'z'); SPR['i_bream'] = fish('n', 'r'); SPR['i_tuna'] = fish('z', 'Z')
def gate():
    im = canvas(22, 18); d = ImageDraw.Draw(im)
    for x in (1, 18): d.rectangle((x, 2, x + 2, 16), fill=hx('#8a5a2c'))
    for y in (5, 11): d.rectangle((3, y, 18, y + 2), fill=hx('#b7906a'))
    d.rectangle((8, 7, 13, 13), fill=hx('#ffe36e')); d.rectangle((9, 4, 12, 7), outline=hx('#e0a81c'))
    d.point((10, 10), fill=hx(K)); d.point((11, 10), fill=hx(K))
    return outline(im)
SPR['gate'] = gate()
def lighthouse():
    im = canvas(30, 62); d = ImageDraw.Draw(im)
    d.polygon([(8, 60), (21, 60), (19, 16), (10, 16)], fill=hx('#ffffff'))
    d.rectangle((10, 26, 19, 32), fill=hx('#e8564e')); d.rectangle((9, 44, 20, 50), fill=hx('#e8564e'))
    d.rectangle((7, 12, 22, 16), fill=hx('#4f86d9'))
    d.rectangle((10, 5, 19, 12), fill=hx('#ffe36e')); d.line((14, 5, 14, 12), fill=hx('#e0a81c'))
    d.polygon([(8, 5), (21, 5), (15, 0), (14, 0)], fill=hx('#e8564e'))
    d.rectangle((13, 52, 16, 60), fill=hx('#7a4826'))
    return outline(im)
SPR['lighthouse'] = lighthouse()
def palm():
    im = canvas(26, 36); d = ImageDraw.Draw(im)
    d.line((13, 34, 12, 12), fill=hx('#8a5a2c'), width=3)
    for (x, y) in ((3, 12), (22, 12), (6, 4), (20, 4), (13, 1)): d.line((12, 11, x, y), fill=hx('#3f9140'), width=3)
    for (x, y) in ((1, 15), (24, 15)): d.line((12, 11, x, y), fill=hx('#63b84a'), width=2)
    return outline(im)
SPR['palm'] = palm()
def stump():
    im = canvas(16, 12); d = ImageDraw.Draw(im)
    d.rectangle((2, 4, 13, 10), fill=hx('#8a5a2c')); d.ellipse((2, 1, 13, 6), fill=hx('#d9a868')); d.ellipse((5, 2, 10, 5), outline=hx('#b7906a'))
    return outline(im)
SPR['stump'] = stump()
npc('npc_keep', recolor(TRAVEL, {'4': 'z', 'z': 'w', 'B': 'W'}), {'p': 'z', 'P': 'Z', 't': 'w', 'T': 'x'}, {'p': 'w', 'P': 'W'})

# ------------------------------------------------------------ f10：むらの東・ことばの木・あたらしい村の人
ICON_STAR = ["..l..", ".lll.", "lllll", ".lLl.", "l...l"]
ICON_BAG = [".kkk.", "kpppk", "kpPpk", "kpppk", ".kkk."]
ICON_ANVIL = ["aaaaa", ".aAa.", "..A..", ".AAA.", "AAAAA"]
SPR['b_hall'] = building('#e8564e', '#c73a3e', '#f9a8a8', '#f8dc7c', ICON_STAR)
SPR['b_zakka'] = building('#f58fb4', '#d96a94', '#ffc7da', '#7fc8f0', ICON_BAG)
SPR['b_smith'] = building('#7c8494', '#5a6272', '#b3bac8', '#f7a531', ICON_ANVIL)
def wordtree(stage):
    """ことばの木。0＝かれ木／1＝め／2＝わか葉／3＝しげる／4＝花"""
    im = canvas(64, 78); d = ImageDraw.Draw(im); rnd = random.Random(40 + stage)
    d.polygon([(26, 76), (38, 76), (36, 44), (28, 44)], fill=hx('#8a5a2c')); d.line((36, 44, 37, 76), fill=hx('#6a3e1e'))
    for (x0, y0, x1, y1) in ((30, 46, 14, 26), (34, 46, 50, 24), (32, 44, 32, 14), (22, 36, 8, 34), (42, 34, 56, 36), (32, 28, 22, 10), (32, 28, 44, 8)):
        d.line((x0, y0, x1, y1), fill=hx('#8a5a2c'), width=3 if y0 > 40 else 2)
    if stage >= 1:
        blobs = [(32, 16, 15), (16, 26, 12), (48, 24, 12), (24, 12, 10), (42, 10, 10), (10, 36, 8), (54, 36, 8), (32, 30, 13)]
        n = {1: 0, 2: 5, 3: 8, 4: 8}[stage]
        for (cx, cy, r) in blobs[:n]:
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=hx('#3f9140')); d.ellipse((cx - r + 2, cy - r + 1, cx + r - 3, cy + r - 5), fill=hx('#63b84a'))
        for _ in range({1: 14, 2: 26, 3: 40, 4: 40}[stage]):
            x, y = rnd.randrange(6, 58), rnd.randrange(4, 42)
            if stage == 1 or im.getpixel((x, y))[3]: d.point((x, y), fill=hx('#93da6c'))
        if stage == 4:
            for _ in range(34):
                x, y = rnd.randrange(6, 58), rnd.randrange(3, 42)
                if im.getpixel((x, y))[3]: d.rectangle((x, y, x + 1, y + 1), fill=hx('#ff8fb8')); d.point((x, y), fill=hx('#ffffff'))
    return outline(im)
for _s in range(5): SPR['wordtree%d' % _s] = wordtree(_s)
npc('npc_mayor', recolor(GRANDPA, {'C': 's', 'w': 'V', 'W': '5'}), {'p': '5', 'P': 'Z', 't': 'V', 'T': '5'}, {'p': 'Z', 'P': 'Z', 'b': 'B'})
npc('npc_smith', recolor(KID, {'H': 'e', 'h': 'e'}), {'p': 'A', 'P': 'e', 't': 'a', 'T': 'A'}, {'p': 'N', 'P': 'B'})
npc('npc_zakka', recolor(BAKER, {'w': '1', 'W': 'q', 'h': 'o', 'H': 'O'}), {'p': 'C', 'P': '4', 't': 'w', 'T': 'x'}, {'p': 'w', 'P': 'W'})
npc('npc_fisher', recolor(TRAVEL, {'4': '2', 'z': 'u', 'B': 'e'}), {'p': 'C', 'P': 'z', 't': 'w', 'T': 'x'}, {'p': 'N', 'P': 'N'})
SPR['i_leaf'] = grid([
    "................", "................", ".........kkkk...", ".......kkiigk...", "......kiiiiGk...", ".....kiigiGGk...",
    "....kiiigiGGk...", "....kiigiGGk....", "...kiigiGGGk....", "...kigiGGGk.....", "...kgiGGGk......", "..kkGGGkk.......",
    ".kBkkkk.........", ".kk.............", "................", "................"])

# ------------------------------------------------------------ f11：ざっかやの プレゼント
SPR['i_present'] = grid([
    "................", "....kk....kk....", "...kppk..kppk...", "...kpPpkkpPpk...", "....kkpppkkk....", "..kkkkkpPkkkkk..",
    "..k44444p4444k..", "..k44444p444zk..", "..kkkkkkpkkkkk..", "...k4444p444zk..", "...k4444p444zk..", "...k4444p444zk..",
    "...k4444p44zzk..", "...kkkkkkkkkk...", "................", "................"])
SPR['i_cookie'] = grid([
    "................", "................", ".....kkkkkk.....", "...kkQQQQQQkk...", "..kQQQQQBQQQMk..", "..kQBQQQQQQQMk..",
    ".kQQQQQQQQBQQMk.", ".kQQQQBQQQQQQMk.", ".kQQQQQQQQQQMMk.", ".kQQBQQQQBQQMMk.", "..kQQQQQQQQMMk..", "..kQQQBQQQMMMk..",
    "...kkMMMMMMkk...", ".....kkkkkk.....", "................", "................"])

# ------------------------------------------------------------ f12：どうくつ・こうせき・りょうり・キッチン・ブラシ・赤ちゃん
def cavefloor(seed):
    im = Image.new('RGBA', (T, T), hx('#6f6a7a')); speckle(im, ['#625d6e', '#7d7889', '#57536a'], 30, seed); return im
SPR['cave0'] = cavefloor(81); SPR['cave1'] = cavefloor(82)
def cavewall():
    im = Image.new('RGBA', (T, T), hx('#3b3648')); speckle(im, ['#2f2b3c', '#4a4558'], 40, 83)
    ImageDraw.Draw(im).line((0, 15, 15, 15), fill=hx('#231f2e')); return im
SPR['cavewall'] = cavewall()
def cavedoor():
    im = canvas(28, 28); d = ImageDraw.Draw(im)
    d.pieslice((1, 2, 26, 44), 180, 360, fill=hx('#8a8494')); d.rectangle((1, 22, 26, 27), fill=hx('#8a8494'))
    d.pieslice((6, 8, 21, 40), 180, 360, fill=hx('#231f2e')); d.rectangle((6, 22, 21, 27), fill=hx('#231f2e'))
    return outline(im)
SPR['cave_door'] = cavedoor()
ORE = [
    "................", "................", "......kkkk......", ".....kaaaak.....", "....kaawaaAk....", "...kaaaaaaAAk...",
    "..kaawaaaaaAAk..", "..kaaaaaaaAAAk..", ".kaaaaaawaAAAAk.", ".kaaaaaaaaAAAAk.", ".kAaaaaaaAAAAAk.", "..kAAaaAAAAAAk..",
    "...kkAAAAAAkk...", ".....kkkkkk.....", "................", "................"]
SPR['i_copper'] = grid(recolor(ORE, {'a': 'o', 'A': 'O'})); SPR['i_silver'] = grid(recolor(ORE, {'a': 'x', 'A': 'a'}))
SPR['i_gold'] = grid(recolor(ORE, {'a': 'l', 'A': 'L'})); SPR['i_gem'] = grid(recolor(ORE, {'a': '4', 'A': 'z'}))
DISH = [
    "................", "................", "................", "....kkkkkkkk....", "..kkaaaaaaaakk..", ".kwaaAaaaaAaawk.",
    ".kwwaaaaaaaawwk.", ".kWwwwwwwwwwwWk.", "..kWWwwwwwwWWk..", "...kWWWWWWWWk...", "....kkWWWWkk....", "......kkkk......",
    "................", "................", "................", "................"]
SPR['i_stew'] = grid(recolor(DISH, {'a': 'd', 'A': 'o'})); SPR['i_salad'] = grid(recolor(DISH, {'a': 'g', 'A': 'r'}))
SPR['i_omelet'] = grid(recolor(DISH, {'a': 'l', 'A': 'r'})); SPR['i_jam'] = grid(recolor(DISH, {'a': '1', 'A': 'q'}))
SPR['i_brush'] = grid([
    "................", "................", "..........kk....", ".........kNNk...", "........kNNk....", ".......kNNk.....",
    "....kkkNNk......", "...kyyykk.......", "..kyYyYyk.......", "..kyYyYyk.......", "..kyYyYyk.......", "..kkkkkkk.......",
    "................", "................", "................", "................"])
def stove():
    im = canvas(26, 32); d = ImageDraw.Draw(im)
    d.rectangle((1, 8, 24, 30), fill=hx('#c3c7d2')); d.rectangle((1, 8, 24, 12), fill=hx('#9a9fae'))
    d.ellipse((4, 5, 10, 9), fill=hx('#4a3222')); d.ellipse((15, 5, 21, 9), fill=hx('#4a3222'))
    d.rectangle((5, 16, 20, 27), fill=hx('#7a4826')); d.rectangle((7, 18, 18, 23), fill=hx('#f7a531')); d.line((6, 15, 19, 15), fill=hx('#ffffff'))
    return outline(im)
SPR['stove'] = stove()
for _k in ('cow', 'sheep'):
    for _f in (0, 1):
        _a = SPR['%s%d' % (_k, _f)]; SPR['%sb%d' % (_k, _f)] = _a.resize((max(1, _a.size[0] * 2 // 3), max(1, _a.size[1] * 2 // 3)), Image.NEAREST)

# ------------------------------------------------------------ 書き出し
# ------------------------------------------------------------ f14：あたらしい フィールド（かじゅえん・もりの おく・むらの 西）
def swap(im, m):
    im = im.copy(); px = im.load(); mm = {hx(a)[:3]: hx(b) for a, b in m.items()}
    for y in range(im.height):
        for x in range(im.width):
            c = px[x, y]
            if c[3] and c[:3] in mm: px[x, y] = mm[c[:3]]
    return im
def appletree():
    im = tree().copy(); d = ImageDraw.Draw(im)
    for (x, y) in ((9, 12), (19, 9), (25, 19), (13, 22), (20, 25), (6, 20)):
        d.rectangle((x, y, x + 2, y + 2), fill=hx('#e8564e')); d.point((x, y), fill=hx('#ffb3c1')); d.point((x + 2, y + 2), fill=hx('#c73a3e'))
    return im
SPR['appletree'] = appletree()
def bigtree():
    im = canvas(48, 60); d = ImageDraw.Draw(im)
    d.rectangle((20, 38, 28, 56), fill=hx('#9a6238')); d.rectangle((26, 38, 28, 56), fill=hx('#7a4826'))
    d.polygon([(15, 58), (20, 50), (28, 50), (33, 58)], fill=hx('#9a6238'))
    for (x, y, r) in ((24, 22, 20), (11, 28, 11), (37, 28, 11), (24, 36, 13)):
        d.ellipse((x - r, y - r, x + r, y + r), fill=hx('#2f7636'))
    for (x, y, r) in ((23, 19, 17), (11, 25, 8), (36, 25, 8), (23, 33, 10)):
        d.ellipse((x - r, y - r, x + r, y + r), fill=hx('#3f9140'))
    for (x, y, r) in ((18, 14, 10), (9, 22, 4), (32, 20, 6), (20, 28, 5)):
        d.ellipse((x - r, y - r, x + r, y + r), fill=hx('#57ad48'))
    px = im.load(); rnd = random.Random(14)
    for _ in range(60):
        x, y = rnd.randrange(5, 43), rnd.randrange(5, 46)
        if px[x, y][3] and px[x, y][:3] not in (hx('#9a6238')[:3], hx('#7a4826')[:3]): px[x, y] = hx(rnd.choice(['#2f7636', '#7fcf5e']))
    return outline(im)
SPR['bigtree'] = bigtree()
def item16(draw):
    im = canvas(16, 16); draw(ImageDraw.Draw(im)); return outline(im)
def _apple(d):
    d.ellipse((3, 5, 12, 13), fill=hx('#e8564e')); d.ellipse((4, 6, 7, 9), fill=hx('#f9a8a8')); d.rectangle((7, 3, 8, 5), fill=hx('#7a4826')); d.rectangle((9, 3, 11, 4), fill=hx('#63b84a')); d.arc((6, 8, 12, 13), 0, 90, fill=hx('#c73a3e'))
def _berry(d):
    for (x, y) in ((3, 7), (8, 6), (6, 10)): d.ellipse((x, y, x + 4, y + 4), fill=hx('#d9667a')); d.point((x + 1, y + 1), fill=hx('#ffb3c1'))
    d.rectangle((6, 3, 9, 4), fill=hx('#63b84a')); d.point((7, 5), fill=hx('#3f9140'))
def _herb(d):
    d.line((8, 13, 8, 5), fill=hx('#3f9140'))
    for (x, y) in ((5, 4), (9, 3), (4, 8), (10, 7), (6, 11)): d.ellipse((x, y, x + 3, y + 2), fill=hx('#3f9140')); d.point((x + 1, y + 1), fill=hx('#b7f08a'))
def _bouquet(d):
    d.polygon([(5, 9), (10, 9), (8, 14), (7, 14)], fill=hx('#f6c8dc')); d.line((5, 9, 10, 9), fill=hx('#e2558a'))
    for (x, y, c) in ((3, 4, '#e8564e'), (7, 2, '#ffd84a'), (10, 5, '#c79bff')): d.ellipse((x, y, x + 3, y + 3), fill=hx(c))
    d.point((6, 8), fill=hx('#63b84a')); d.point((9, 8), fill=hx('#63b84a'))
SPR['i_apple'] = item16(_apple); SPR['i_rasp'] = item16(_berry); SPR['i_herb'] = item16(_herb); SPR['i_tulipb'] = item16(_bouquet)
def chest(open_):
    im = canvas(16, 15); d = ImageDraw.Draw(im)
    d.rectangle((1, 7, 14, 13), fill=hx('#a9763f')); d.rectangle((1, 11, 14, 13), fill=hx('#8a5a2c')); d.rectangle((7, 7, 8, 13), fill=hx('#f2c53a'))
    if open_:
        d.rectangle((1, 1, 14, 3), fill=hx('#8a5a2c')); d.rectangle((2, 4, 13, 6), fill=hx('#4a3222')); d.rectangle((4, 4, 6, 5), fill=hx('#ffe36e')); d.rectangle((9, 4, 11, 5), fill=hx('#ffe36e')); d.point((7, 3), fill=hx('#ffffff'))
    else:
        d.rectangle((1, 3, 14, 7), fill=hx('#d9a868')); d.rectangle((1, 3, 14, 4), fill=hx('#eeb169')); d.rectangle((7, 3, 8, 7), fill=hx('#f2c53a')); d.rectangle((6, 7, 9, 9), fill=hx('#ffe36e')); d.point((7, 8), fill=hx('#4a3222'))
    return outline(im)
SPR['chest0'] = chest(False); SPR['chest1'] = chest(True)
SPR['owl'] = grid([
    "..kk....kk..", ".kBBkkkkBBk.", ".kBbbbbbbBk.", "kbwwbbbbwwbk", "kbwekbbkewbk", "kbwwboobwwbk", "kbbbbobbbbbk", "kbQbQbQbQbbk", "kbbQbQbQbbbk", "kbQbQbQbQbbk", ".kbbbbbbbbk.", "..kokkkkok..", "...k....k..."])
def swing():
    im = canvas(26, 24); d = ImageDraw.Draw(im)
    d.line((2, 22, 6, 2), fill=hx('#9a9fae'), width=2); d.line((23, 22, 19, 2), fill=hx('#9a9fae'), width=2); d.rectangle((5, 1, 20, 2), fill=hx('#c3c7d2'))
    for x in (9, 16): d.line((x, 3, x, 15), fill=hx('#7a4826'))
    d.rectangle((8, 15, 17, 17), fill=hx('#e8564e')); d.rectangle((8, 17, 17, 17), fill=hx('#c73a3e'))
    return outline(im)
SPR['swing'] = swing()
def slide():
    im = canvas(28, 22); d = ImageDraw.Draw(im)
    d.rectangle((3, 3, 5, 20), fill=hx('#9a9fae')); d.rectangle((9, 3, 11, 20), fill=hx('#9a9fae'))
    for y in (7, 11, 15): d.line((3, y, 11, y), fill=hx('#c3c7d2'))
    d.rectangle((2, 2, 12, 4), fill=hx('#7db7ff'))
    d.polygon([(11, 3), (25, 17), (25, 20), (22, 20), (11, 8)], fill=hx('#ffd84a')); d.line((11, 8, 22, 20), fill=hx('#e0a81c'))
    return outline(im)
SPR['slide'] = slide()
SPR['mailbox'] = grid([
    "..kkkkkk..", ".krrrrrrk.", "krrrrrrrrk", "krwwwwwrrk", "krrrrrrrrk", "kEEEEEEEEk", ".kkkkkkkk.", "....kk....", "....kM....", "....kM....", "....kM....", "....kM....", "...kkkk..."])
def flowerbed():
    im = canvas(34, 12); d = ImageDraw.Draw(im)
    d.rectangle((1, 5, 32, 10), fill=hx('#8a5a2c')); d.rectangle((1, 5, 32, 6), fill=hx('#a9763f'))
    cols = ['#ff8fb8', '#ffd84a', '#ffffff', '#c79bff', '#ffa860', '#e8564e']
    for i in range(6):
        x = 3 + i * 5; d.rectangle((x + 1, 4, x + 1, 6), fill=hx('#3f9140')); d.rectangle((x, 1, x + 2, 3), fill=hx(cols[i])); d.point((x + 1, 2), fill=hx('#f2c53a'))
    return outline(im)
SPR['flowerbed'] = flowerbed()
SPR['house_b'] = swap(house(), {'#e8564e': '#4f86d9', '#c73a3e': '#3a66b0', '#f58a78': '#7db7ff', '#a82c34': '#2c4f8c'})
SPR['house_g'] = swap(house(), {'#e8564e': '#63b84a', '#c73a3e': '#3f9140', '#f58a78': '#93da6c', '#a82c34': '#2f7636'})

# ------------------------------------------------------------ f16：みずうみ・まきばの おく・花ばたけ・川と はし
def pier():
    im = canvas(18, 46); d = ImageDraw.Draw(im)
    d.rectangle((1, 0, 16, 45), fill=hx('#c08a52'))
    for y in range(0, 46, 5): d.line((1, y, 16, y), fill=hx('#8a5a2c'))
    d.line((1, 0, 1, 45), fill=hx('#a9763f')); d.line((16, 0, 16, 45), fill=hx('#a9763f'))
    for y in (2, 22, 42): d.rectangle((0, y, 2, y + 2), fill=hx('#7a4826')); d.rectangle((15, y, 17, y + 2), fill=hx('#7a4826'))
    return outline(im)
SPR['pier'] = pier()
def boat():
    im = canvas(30, 14); d = ImageDraw.Draw(im)
    d.polygon([(1, 4), (28, 4), (24, 12), (5, 12)], fill=hx('#b06a3c')); d.polygon([(4, 5), (25, 5), (22, 9), (7, 9)], fill=hx('#f1dfc0'))
    d.line((1, 4, 28, 4), fill=hx('#7a4826')); d.rectangle((13, 5, 15, 9), fill=hx('#c08a52')); d.line((8, 2, 20, 10), fill=hx('#8a5a2c'))
    return outline(im)
SPR['boat'] = boat()
def hive():
    im = canvas(16, 22); d = ImageDraw.Draw(im)
    d.rectangle((6, 14, 9, 21), fill=hx('#8a5a2c')); d.rectangle((2, 13, 13, 15), fill=hx('#a9763f'))
    for i, (x0, x1) in enumerate(((5, 10), (3, 12), (2, 13), (2, 13), (3, 12))):
        y = 2 + i * 2; d.rectangle((x0, y, x1, y + 1), fill=hx('#f2c53a' if i % 2 == 0 else '#e0a81c'))
    d.rectangle((7, 9, 8, 11), fill=hx('#4a3222')); d.point((6, 1), fill=hx('#f2c53a')); d.point((9, 1), fill=hx('#f2c53a'))
    return outline(im)
SPR['hive'] = hive()
def bridge():
    im = canvas(30, 72); d = ImageDraw.Draw(im)
    d.rectangle((3, 0, 26, 71), fill=hx('#c08a52'))
    for y in range(0, 72, 6): d.line((3, y, 26, y), fill=hx('#8a5a2c'))
    for x in (0, 27): d.rectangle((x, 0, x + 2, 71), fill=hx('#7a4826')); d.line((x + 1, 0, x + 1, 71), fill=hx('#a9763f'))
    for y in (0, 22, 46, 68): d.rectangle((0, y, 3, y + 3), fill=hx('#5c3a1e')); d.rectangle((26, y, 29, y + 3), fill=hx('#5c3a1e'))
    return outline(im)
SPR['bridge'] = bridge()
def _honey(d):
    d.rectangle((4, 6, 11, 13), fill=hx('#f2c53a')); d.rectangle((4, 11, 11, 13), fill=hx('#e0a81c')); d.rectangle((3, 4, 12, 5), fill=hx('#c73a3e')); d.rectangle((5, 7, 6, 10), fill=hx('#fff1a8')); d.rectangle((5, 2, 10, 3), fill=hx('#e8564e'))
def _lotus(d):
    d.ellipse((2, 9, 13, 14), fill=hx('#3f9140')); d.line((7, 11, 13, 9), fill=hx('#2f7636'))
    for (x0, y0, x1, y1) in ((6, 3, 9, 10), (3, 5, 7, 10), (8, 5, 12, 10)): d.ellipse((x0, y0, x1, y1), fill=hx('#ff8fb8'))
    d.ellipse((6, 6, 9, 9), fill=hx('#ffd84a')); d.point((7, 3), fill=hx('#ffffff'))
def _clover(d):
    d.line((8, 9, 9, 14), fill=hx('#2f7636'))
    for (x, y) in ((4, 2), (8, 2), (4, 6), (8, 6)): d.ellipse((x, y, x + 4, y + 4), fill=hx('#57ad48')); d.point((x + 1, y + 1), fill=hx('#b7f08a'))
    d.point((8, 6), fill=hx('#2f7636'))
def _pebble(d):
    d.ellipse((2, 5, 13, 13), fill=hx('#7db7ff')); d.ellipse((3, 6, 8, 9), fill=hx('#d6ebff')); d.arc((2, 5, 13, 13), 20, 120, fill=hx('#4f86d9')); d.point((11, 4), fill=hx('#ffffff')); d.point((12, 3), fill=hx('#ffffff')); d.point((13, 4), fill=hx('#ffffff')); d.point((12, 5), fill=hx('#ffffff'))
SPR['i_honey'] = item16(_honey); SPR['i_lotus'] = item16(_lotus); SPR['i_clover'] = item16(_clover); SPR['i_pebble'] = item16(_pebble)

def pack(sprites, width=256):
    names = sorted(sprites, key=lambda n: (-sprites[n].size[1], n))
    x = y = rowh = 0; pos = {}
    for n in names:
        w, h = sprites[n].size
        if x + w > width: x = 0; y += rowh + 1; rowh = 0
        pos[n] = (x, y, w, h); x += w + 1; rowh = max(rowh, h)
    H = y + rowh
    atlas = canvas(width, H)
    for n in names: atlas.alpha_composite(sprites[n], pos[n][:2])
    return atlas, pos

def sheet(sprites, scale=5, cols=10, bg=(134, 207, 92, 255)):
    names = list(sprites); cw = max(s.size[0] for s in sprites.values()) + 4; ch = max(s.size[1] for s in sprites.values()) + 4
    rows = (len(names) + cols - 1) // cols
    im = Image.new('RGBA', (cols * cw, rows * ch), bg)
    for i, n in enumerate(names):
        s = sprites[n]; im.alpha_composite(s, ((i % cols) * cw + 2, (i // cols) * ch + 2))
    return im.resize((im.size[0] * scale, im.size[1] * scale), Image.NEAREST)

if __name__ == '__main__':
    os.makedirs(os.path.join(OUT, 'img'), exist_ok=True)
    atlas, pos = pack(SPR, 384)
    atlas.save(os.path.join(OUT, 'img', 'atlas.png'), optimize=True)
    with open(os.path.join(OUT, 'atlas.js'), 'w') as f:
        f.write('/* tools/gen_sprites.py が作るファイル（手で直さない） */\nconst ATLAS_SIZE = [%d,%d];\nconst ATLAS = ' % atlas.size + json.dumps(pos, separators=(',', ':'), sort_keys=True) + ';\n')
    print('sprites:', len(SPR), 'atlas:', atlas.size)
    if len(sys.argv) > 1:
        pick = {n: s for n, s in SPR.items() if any(n.startswith(p) for p in sys.argv[2:])} if len(sys.argv) > 2 else SPR
        sheet(pick).save(sys.argv[1])
